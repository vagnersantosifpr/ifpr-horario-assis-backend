const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

/**
 * Converte uma string com vírgula decimal para um número.
 * Ex: "11,4" -> 11.4
 * @param {string} str A string a ser convertida.
 * @returns {number|null} O número convertido ou null se inválido.
 */
function parseDecimal(str) {
    if (typeof str !== 'string' || !str.trim()) return null;
    const cleanedStr = str.replace(',', '.');
    const num = parseFloat(cleanedStr);
    return isNaN(num) ? null : num;
}

/**
 * Converte um intervalo de string para um objeto com min e max.
 * Ex: "4 a 10" -> { min: 4, max: 10 }
 * @param {string} str A string do intervalo.
 * @returns {{min: number, max: number}|null} Objeto com min/max ou null.
 */
function parseRange(str) {
    if (typeof str !== 'string' || !str.trim()) return null;
    const parts = str.split('a').map(part => parseInt(part.trim(), 10));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { min: parts[0], max: parts[1] };
    }
    return null;
}


// --- LÓGICA PRINCIPAL ---

try {
    const inputFilePath = path.join(__dirname, 'Previsão de CH Docente Assis Chat. 2026.1 - Planejamento da distribuição de disciplinas - Pessoal 2026.1.csv');
    const outputFilePath = path.join(__dirname, 'carga_horaria_docentes.json');
    
    console.log(`Lendo o arquivo CSV de: ${inputFilePath}`);
    const fileContent = fs.readFileSync(inputFilePath, 'utf-8');

    // Usamos 'columns: true' para tratar a primeira linha como cabeçalho
    // e 'skip_empty_lines' para ignorar linhas em branco.
    const records = parse(fileContent, {
        columns: true,
        trim: true,
        skip_empty_lines: true,
        // Renomeamos as colunas para chaves JSON mais limpas
        on_record: (record) => {
            return {
                nome: record['NOME'],
                area: record['ÁREA'],
                macroarea: record['MACROÁREA'],
                limiteAulas: parseRange(record['Limite de aulas (minímo e máximo)']),
                metaChAula: parseInt(record['Meta CH de aula'], 10) || null,
                regimeTrabalho: record['CH'], // Ex: DE, 40, PSS, 20
                funcao: record['Função'] || null,
                fatorRCHP: parseDecimal(record['Fator RCHP']),
                observacoes: record['OBSERVAÇÕES'] || null,
            };
        }
    });

    fs.writeFileSync(outputFilePath, JSON.stringify(records, null, 2), 'utf-8');
    console.log(`✅ Sucesso! Arquivo JSON gerado em: ${outputFilePath}`);

} catch (error) {
    console.error('❌ Ocorreu um erro ao processar o arquivo:', error);
}