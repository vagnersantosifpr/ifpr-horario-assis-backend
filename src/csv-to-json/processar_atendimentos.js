const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

// Mapeamento para normalizar os dias da semana
const mapaDias = {
    'segunda-feira': 'Segunda',
    'terça-feira': 'Terça',
    'quarta-feira': 'Quarta',
    'quinta-feira': 'Quinta',
    'sexta-feira': 'Sexta',
};

/**
 * Normaliza uma string de dia da semana. Ex: "Quinta-feira" -> "Quinta"
 * @param {string} diaStr String do dia da semana.
 * @returns {string|null} O dia normalizado ou null se inválido.
 */
function normalizarDiaSemana(diaStr) {
    if (!diaStr) return null;
    const diaLimpo = diaStr.toLowerCase().trim();
    return mapaDias[diaLimpo] || null;
}

/**
 * Normaliza uma string de horário, extraindo início e fim.
 * Lida com formatos como "13:00 - 17:00", "14h-16h", "Das 13h às 17h".
 * @param {string} horarioStr A string do horário a ser processada.
 * @returns {{inicio: string, fim: string}|null} Objeto com início/fim ou null.
 */
function normalizarHorario(horarioStr) {
    if (!horarioStr) return null;

    // Remove palavras e caracteres extras para facilitar o parse
    const str = horarioStr.toLowerCase().replace(/das|às|as/g, '').trim();

    let match;

    // Tenta diferentes padrões de regex em ordem de especificidade
    // 1. Formato "HH:mm - HH:mm" (ex: 13:00 - 17:00)
    match = str.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
    if (match) {
        return { inicio: match[1], fim: match[2] };
    }
    
    // 2. Formato "HHhMM-HHhMM" ou "HHh-HHh" (ex: 13h10-15h10 ou 16h-18h)
    match = str.match(/(\d{1,2}h\d{0,2})\s*-\s*(\d{1,2}h\d{0,2})/);
    if (match) {
        const inicio = match[1].replace('h', ':').padEnd(5, '00');
        const fim = match[2].replace('h', ':').padEnd(5, '00');
        return { inicio, fim };
    }
    
    // 3. Formato "HHh MMh" (ex: 14h 16h)
     match = str.match(/(\d{1,2}h)\s+(\d{1,2}h)/);
     if (match) {
        const inicio = match[1].replace('h', ':').padEnd(5, '00');
        const fim = match[2].replace('h', ':').padEnd(5, '00');
        return { inicio, fim };
    }

    // 4. Formato "HH:mm-HH:mm" (sem espaços)
    match = str.match(/(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
    if (match) {
        return { inicio: match[1], fim: match[2] };
    }
    
    // 5. Formato "HH -HH" (com espaço e sem minutos)
    match = str.match(/(\d{2})\s*-(\d{2})/);
    if (match) {
        return { inicio: `${match[1]}:00`, fim: `${match[2]}:00` };
    }

    return null; // Retorna null se nenhum formato corresponder
}

// --- LÓGICA PRINCIPAL ---

try {
    const inputFilePath = path.join(__dirname, '2025 _ Horários de Atendimento - PÚBLICO - [2025] Registro de horário.csv');
    const outputFilePath = path.join(__dirname, 'horarios_atendimento_docentes.json');

    console.log(`Lendo o arquivo CSV de: ${inputFilePath}`);
    const fileContent = fs.readFileSync(inputFilePath, 'utf-8');

    const records = parse(fileContent, {
        from_line: 6, // Começa a ler os dados a partir da linha 6
        trim: true,
    });

    const docentes = [];

    for (const record of records) {
        const nome = record[0];
        const email = record[1].replace(';', '').trim(); // Limpa e-mails com ponto e vírgula

        if (!nome) continue; // Pula linhas vazias

        const docente = {
            nome,
            email,
            atendimentos: [],
        };
        
        // Caso especial: Vinicius de Souza Lamego, com formato complexo na primeira coluna
        if (nome.includes("Vinicius de Souza Lamego")) {
             const linhas = record[2].split('\n');
             linhas.forEach(linha => {
                 const diaMatch = linha.match(/(segunda|terça|quarta|quinta|sexta)/i);
                 const horarioMatch = linha.match(/(\d{1,2}:\d{2})\s*às\s*(\d{1,2}:\d{2})/i);
                 if (diaMatch && horarioMatch) {
                     docente.atendimentos.push({
                         dia: normalizarDiaSemana(diaMatch[0] + '-feira'),
                         inicio: horarioMatch[1],
                         fim: horarioMatch[2],
                         observacoes: linha.split(':')[0].trim()
                     });
                 }
             });
        } else {
             // Processa os 3 blocos de horário
            const blocos = [
                { dia: record[2], horario: record[3], obs: record[4] },
                { dia: record[5], horario: record[6], obs: record[7] },
                { dia: record[8], horario: record[9], obs: record[10] },
            ];

            for (const bloco of blocos) {
                const diaNormalizado = normalizarDiaSemana(bloco.dia);
                const horarioNormalizado = normalizarHorario(bloco.horario);

                if (diaNormalizado && horarioNormalizado) {
                    docente.atendimentos.push({
                        dia: diaNormalizado,
                        ...horarioNormalizado,
                        observacoes: bloco.obs || null,
                    });
                } else if (!diaNormalizado && !horarioNormalizado && bloco.obs) {
                    // Captura observações gerais quando não há horário definido (ex: licença)
                     if (docente.atendimentos.length === 0) {
                        docente.atendimentos.push({
                           dia: null, inicio: null, fim: null, observacoes: bloco.obs
                        });
                     }
                }
            }
        }
       
        docentes.push(docente);
    }

    fs.writeFileSync(outputFilePath, JSON.stringify(docentes, null, 2));
    console.log(`✅ Sucesso! Arquivo JSON gerado em: ${outputFilePath}`);

} catch (error) {
    console.error('❌ Ocorreu um erro ao processar o arquivo:', error);
}