require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const path = require('path');
const { beregnPrisPerKvm } = require('./modules/pricePerSqm');

const app = express();
const PORT = process.env.PORT || 3000;

// =============================================
// Middleware
// =============================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================================
// Database konfiguration
// =============================================
const dbConfig = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: true,                  // Påkrævet for Azure SQL
        trustServerCertificate: false
    }
};

// Global database connection pool
let pool;

async function connectToDatabase() {
    try {
        pool = await sql.connect(dbConfig);
        console.log('Forbundet til MSSQL databasen.');
    } catch (err) {
        console.error('Fejl ved forbindelse til databasen:', err.message);
        process.exit(1);
    }
}

// =============================================
// Routes
// =============================================

// GET "/" — Forside med oversigt over de 25 seneste boligannoncer
app.get('/', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT TOP 25 id, adresse, stoerrelse, antal_visninger, pris
            FROM Boligannoncer
            ORDER BY oprettet_dato DESC
        `);
        res.render('index', { boliger: result.recordset });
    } catch (err) {
        console.error('Fejl ved hentning af boliger:', err.message);
        res.status(500).send('Der opstod en fejl ved hentning af boliger.');
    }
});

// GET "/listing/:id" — Detaljeside for én specifik bolig
app.get('/listing/:id', async (req, res) => {
    try {
        const boligId = parseInt(req.params.id);

        // Opdater visningtæller med SQL UPDATE
        await pool.request()
            .input('id', sql.Int, boligId)
            .query('UPDATE Boligannoncer SET antal_visninger = antal_visninger + 1 WHERE id = @id');

        // Hent boligen med SQL SELECT
        const result = await pool.request()
            .input('id', sql.Int, boligId)
            .query('SELECT * FROM Boligannoncer WHERE id = @id');

        if (result.recordset.length === 0) {
            return res.status(404).send('Bolig ikke fundet.');
        }

        const bolig = result.recordset[0];
        bolig.prisPerKvm = beregnPrisPerKvm(bolig.pris, bolig.stoerrelse);

        res.render('listing', { bolig });
    } catch (err) {
        console.error('Fejl ved hentning af bolig:', err.message);
        res.status(500).send('Der opstod en fejl ved hentning af boligen.');
    }
});

// POST "/add-listing" — Tilføj en ny boligannonce
app.post('/add-listing', async (req, res) => {
    try {
        const { adresse, boligtype, pris, stoerrelse, antal_vaerelser, opfoerelsesaar } = req.body;

        await pool.request()
            .input('adresse', sql.NVarChar(255), adresse)
            .input('boligtype', sql.NVarChar(50), boligtype)
            .input('pris', sql.Int, parseInt(pris))
            .input('stoerrelse', sql.Int, parseInt(stoerrelse))
            .input('antal_vaerelser', sql.Int, parseInt(antal_vaerelser))
            .input('opfoerelsesaar', sql.Int, parseInt(opfoerelsesaar))
            .query(`
                INSERT INTO Boligannoncer (adresse, boligtype, pris, stoerrelse, antal_vaerelser, opfoerelsesaar)
                VALUES (@adresse, @boligtype, @pris, @stoerrelse, @antal_vaerelser, @opfoerelsesaar)
            `);

        res.json({ success: true, message: 'Boligannonce tilføjet!' });
    } catch (err) {
        console.error('Fejl ved tilføjelse af bolig:', err.message);
        res.status(500).json({ success: false, message: 'Der opstod en fejl.' });
    }
});

// =============================================
// Start server
// =============================================
connectToDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Serveren kører på http://localhost:${PORT}`);
    });
});
