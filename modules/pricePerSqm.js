/**
 * Modul til beregning af pris per kvadratmeter.
 * Importeres og bruges i applikationen.
 */

function beregnPrisPerKvm(pris, stoerrelse) {
    if (!stoerrelse || stoerrelse <= 0) {
        return 0;
    }
    return Math.round(pris / stoerrelse);
}

module.exports = { beregnPrisPerKvm };
