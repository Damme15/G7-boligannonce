require('dotenv').config();
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: { encrypt: true, trustServerCertificate: false }
};

const createTable = `
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Boligannoncer')
BEGIN
    CREATE TABLE Boligannoncer (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        adresse         NVARCHAR(255)   NOT NULL,
        boligtype       NVARCHAR(50)    NOT NULL,
        pris            INT             NOT NULL,
        stoerrelse      INT             NOT NULL,
        antal_vaerelser INT             NOT NULL,
        opfoerelsesaar  INT             NOT NULL,
        oprettet_dato   DATETIME        DEFAULT GETDATE(),
        antal_visninger INT             DEFAULT 0,
        aktiv           BIT             DEFAULT 1
    );
END`;

const seedRows = [
    ['Strandvejen 42, 2900 Hellerup',      'villa',     8500000, 210, 6, 1928],
    ['Nørrebrogade 15, 2200 København N',  'lejlighed', 3200000,  85, 3, 1905],
    ['Roskildevej 300, 2610 Rødovre',      'rækkehus',  4100000, 130, 4, 1972],
    ['Amagerbrogade 88, 2300 København S', 'lejlighed', 2750000,  72, 2, 1935],
    ['Skovvej 7, 2880 Bagsværd',           'villa',     6900000, 185, 5, 1965],
];

(async () => {
    try {
        const pool = await sql.connect(dbConfig);
        await pool.request().query(createTable);
        console.log('Table ready.');

        const existing = await pool.request().query('SELECT COUNT(*) AS n FROM Boligannoncer');
        if (existing.recordset[0].n > 0) {
            console.log(`Table already has ${existing.recordset[0].n} rows — skipping seed.`);
        } else {
            for (const r of seedRows) {
                await pool.request()
                    .input('adresse', sql.NVarChar(255), r[0])
                    .input('boligtype', sql.NVarChar(50), r[1])
                    .input('pris', sql.Int, r[2])
                    .input('stoerrelse', sql.Int, r[3])
                    .input('antal_vaerelser', sql.Int, r[4])
                    .input('opfoerelsesaar', sql.Int, r[5])
                    .query(`INSERT INTO Boligannoncer (adresse, boligtype, pris, stoerrelse, antal_vaerelser, opfoerelsesaar)
                            VALUES (@adresse, @boligtype, @pris, @stoerrelse, @antal_vaerelser, @opfoerelsesaar)`);
            }
            console.log(`Seeded ${seedRows.length} rows.`);
        }
        await pool.close();
    } catch (err) {
        console.error('ERROR:', err.message);
        process.exit(1);
    }
})();
