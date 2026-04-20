-- =============================================
-- G7 Godkendelsesopgave - Boligannoncer
-- SQL Script til oprettelse af database og tabel
-- =============================================

-- Opret databasen (kør dette separat hvis nødvendigt)
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'BoligDB')
BEGIN
    CREATE DATABASE BoligDB;
END
GO

USE BoligDB;
GO

-- Opret tabellen til boligannoncer
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Boligannoncer')
BEGIN
    CREATE TABLE Boligannoncer (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        adresse         NVARCHAR(255)   NOT NULL,
        boligtype       NVARCHAR(50)    NOT NULL,       -- f.eks. 'villa', 'lejlighed', 'rækkehus'
        pris            INT             NOT NULL,       -- pris i kr.
        stoerrelse      INT             NOT NULL,       -- størrelse i m²
        antal_vaerelser INT             NOT NULL,       -- antal værelser
        opfoerelsesaar  INT             NOT NULL,       -- opførelsesår
        oprettet_dato   DATETIME        DEFAULT GETDATE(),  -- dato for oprettelse af annoncen
        antal_visninger INT             DEFAULT 0,      -- starter på 0
        aktiv           BIT             DEFAULT 1       -- 1 = aktiv, 0 = solgt/inaktiv
    );
END
GO

-- Indsæt eksempeldata (valgfrit - til test)
INSERT INTO Boligannoncer (adresse, boligtype, pris, stoerrelse, antal_vaerelser, opfoerelsesaar)
VALUES
    ('Strandvejen 42, 2900 Hellerup',       'villa',      8500000,  210, 6, 1928),
    ('Nørrebrogade 15, 2200 København N',   'lejlighed',  3200000,   85, 3, 1905),
    ('Roskildevej 300, 2610 Rødovre',       'rækkehus',   4100000,  130, 4, 1972),
    ('Amagerbrogade 88, 2300 København S',  'lejlighed',  2750000,   72, 2, 1935),
    ('Skovvej 7, 2880 Bagsværd',           'villa',      6900000,  185, 5, 1965);
GO
