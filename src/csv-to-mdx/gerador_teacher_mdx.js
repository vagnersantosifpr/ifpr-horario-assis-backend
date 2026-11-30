const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// --- CONFIGURAÇÃO ---
const TEACHERS_CSV_PATH = './files_input/exportacao_com_novas_regras_teachers.csv';
const TIMETABLE_CSV_PATH = './files_input/exportacao_com_novas_regras_timetable.csv';
const OUTPUT_DIR = './files_output/horarios_docente_mdx';


// --- ESTRUTURAS DE DADOS E TEMPLATES ---
const timeStructure = [
    { time: "07:30 - 08:20", size: 50 }, { time: "08:20 - 09:10", size: 50 },
    { time: "09:25 - 10:15", size: 50 }, { time: "10:15 - 11:05", size: 50 },
    { time: "11:05 - 11:55", size: 50 }, { time: "13:10 - 14:00", size: 50 },
    { time: "14:00 - 14:50", size: 50 }, { time: "15:05 - 15:55", size: 50 },
    { time: "15:55 - 16:45", size: 50 }, { time: "16:45 - 17:35", size: 50 },
    { time: "17:35 - 19:00", size: 50 }, { time: "19:00 - 19:50", size: 50 }, { time: "19:50 - 20:40", size: 50 },
    { time: "21:00 - 21:50", size: 50 }, { time: "21:50 - 22:40", size: 50 },
];

const createMdxContent = (teacherName, dataObject) => {
    const dataString = JSON.stringify(dataObject, null, 2);
    return `---
sidebar_label: '${teacherName}'
---
    
import { Grid } from "@site/src/components/Grid";
import BrowserOnly from "@docusaurus/BrowserOnly";

export const data = ${dataString}

# ${teacherName}

<div>
  {
    <BrowserOnly>
      {() => (
        <Grid
          title={data.title}
          weekClasses={data.weekClasses}
          time={data.time}
        />
      )}
    </BrowserOnly>
  }
</div>
`;
};

// --- FUNÇÕES AUXILIARES ---
function readCsv(filePath, separator = ',') {
    console.log(`[LOG] Iniciando leitura de: ${filePath}`);
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            // ADICIONE A OPÇÃO mapHeaders PARA LIMPAR OS CABEÇALHOS

            .pipe(csv({
                separator,
                mapHeaders: ({ header }) => header.trim().replace(/\ufeff/g, '').replace(/"/g, '')

            }))
            .on('data', (data) => results.push(data))
            .on('end', () => {
                console.log(`[LOG] Leitura de ${filePath} concluída. Total de ${results.length} linhas lidas.`);
                resolve(results);
            })
            .on('error', (error) => {
                console.error(`[ERRO] Falha ao ler o arquivo ${filePath}:`, error);
                reject(error);
            });
    });
}

function sanitizeFilenameAntigo(name) {
    if (typeof name !== 'string') return '';
    return name
        .replace(/\s+/g, '_')
        .replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e')
        .replace(/[íìîï]/g, 'i').replace(/[óòôö]/g, 'o')
        .replace(/[úùûü]/g, 'u').replace(/[ç]/g, 'c')
        .replace(/[^a-zA-Z0-9_.-]/g, '');
}

function sanitizeFilename(name) {
    if (typeof name !== 'string' || !name) {
        return '';
    }

    return name
        .toLowerCase() // 1. Garante que tudo fique em minúsculas
        .trim()
        .replace(/\s+/g, '_') // 2. Substitui espaços por _
        // 3. Remove acentuação
        .replace(/[áàâãä]/g, 'a')
        .replace(/[éèêë]/g, 'e')
        .replace(/[íìîï]/g, 'i')
        .replace(/[óòôõö]/g, 'o')
        .replace(/[úùûü]/g, 'u')
        .replace(/[ç]/g, 'c')
        // 4. Remove caracteres inválidos para nomes de arquivo
        .replace(/[^a-z0-9_.-]/g, '');
}

function sanitizeRoomName(roomName) {
    if (typeof roomName !== 'string' || !roomName) {
        return '';
    }

    // Passo 1: Remove acentos de forma eficiente
    const semAcentos = roomName
        .normalize('NFD') // Separa os acentos das letras (ex: 'á' -> 'a' + '´')
        .replace(/[\u0300-\u036f]/g, ''); // Remove os caracteres de acentuação

    // Passo 2: Converte, substitui e limpa
    return semAcentos
        .toLowerCase() // Converte para minúsculas
        .replace(/\s+/g, '_') // A MUDANÇA PRINCIPAL: Substitui espaços por underscores
        .replace(/[^a-z0-9_-]/g, '') // Remove tudo que NÃO for letra, número ou underscore
        .replace(/_+/g, '_'); // Garante que não haja underscores duplos (ex: __)
}

// --- LÓGICA PRINCIPAL ---
async function main() {
    try {

        // Mapa para armazenar os IDs que vamos gerar, garantindo que a mesma aula receba sempre o mesmo ID.
        const activityIdMap = new Map();
        let generatedIdCounter = 0; // Um contador para garantir IDs únicos.

        if (!fs.existsSync(OUTPUT_DIR)) {
            fs.mkdirSync(OUTPUT_DIR, { recursive: true });
            console.log(`[LOG] Diretório de saída criado: ${OUTPUT_DIR}`);
        }

        console.log('\n--- INICIANDO LEITURA DOS ARQUIVOS ---');
        const teachers = await readCsv(TEACHERS_CSV_PATH, ';');
        const timetable = await readCsv(TIMETABLE_CSV_PATH, ';');

        // DEBUG: Inspecionar as chaves do primeiro objeto de cada arquivo
        if (teachers.length > 0) {
            console.log('\n[DEBUG] Chaves do primeiro objeto "teacher":', Object.keys(teachers[0]));
            console.log('[DEBUG] Conteúdo do primeiro objeto "teacher":', teachers[0]);
        } else {
            console.warn('[AVISO] O arquivo de professores está vazio ou não pôde ser lido.');
        }
        if (timetable.length > 0) {
            console.log('[DEBUG] Chaves do primeiro objeto "timetable":', Object.keys(timetable[0]));
        } else {
            console.warn('[AVISO] O arquivo de horários está vazio ou não pôde ser lido.');
        }

        console.log('\n[LOG] Mapeando dados do horário...');
        const horarioMapeado = timetable.map(aula => ({
            activityId: aula['Activity Id'],
            professores: aula['Teachers'],
            disciplina: aula['Subject'],
            turmas: aula['Students Sets'],
            sala: sanitizeRoomName(aula['Room']),
            dia: aula['Day'],
            hora: aula['Hour']
            // Assumindo que a ordem das colunas no CSV é esta:
            //"Activity Id";"Day";"Hour";"Students Sets";"Subject";"Teachers";"Activity Tags";"Room";"Comments"
            // activityId: aula[0],   // Primeira coluna
            // dia: aula[1],  // Segunda coluna
            // hora: aula[2],   // Terceira coluna
            // turmas: aula[3],       // Quarta coluna
            // disciplina: aula[4],         // Quinta coluna
            // professores: aula[5],          // Sexta coluna
            // sala: aula[6]          // Sétima coluna
        }));
        console.log('[LOG] Mapeamento concluído.');

        console.log('\n--- INICIANDO GERAÇÃO DOS ARQUIVOS MDX ---');

        let filesGenerated = 0;
        for (const [index, teacher] of teachers.entries()) {
            console.log(`\n[LOG] Processando linha ${index + 1} do arquivo de professores...`);

            // DEBUG: Mostrar exatamente qual chave estamos tentando acessar
            const teacherKey = Object.keys(teacher).find(k => k.includes('Teacher'));
            console.log(`[DEBUG] Chave encontrada para professor: "${teacherKey}"`);

            const teacherName = teacher[teacherKey].trim(); // Usando a chave encontrada dinamicamente

            if (!teacherName) {
                console.warn(`[AVISO] Nenhum nome de professor encontrado na linha ${index + 1}. Chaves disponíveis:`, Object.keys(teacher));
                continue;
            }

            console.log(`[LOG] Professor encontrado: "${teacherName}". Iniciando filtro de aulas.`);

            const teacherClasses = horarioMapeado.filter(aula => {
                const hasProfessor = aula.professores && typeof aula.professores === 'string';
                if (!hasProfessor) return false;
                return aula.professores.trim().includes(teacherName);
            });

            console.log(`[LOG] -> Foram encontradas ${teacherClasses.length} entradas de aula para "${teacherName}".`);

            if (teacherClasses.length === 0) {
                console.warn(`[AVISO] Nenhuma aula correspondente no timetable para "${teacherName}". O arquivo será gerado com horário VAZIO.`);
            } else {
                console.log(`[DEBUG] Primeira aula encontrada para "${teacherName}":`, teacherClasses[0]);
            }

            const dailyGroupedActivities = {};
            for (const aula of teacherClasses) {
                if (!aula.dia) continue;
                let originalActivityId = aula.activityId;
                if (false && !originalActivityId) {
                    // ...vamos criar uma "chave única" para esta aula específica.
                    // A combinação de disciplina, turma e professores é uma boa chave.
                    const classUniqueKey = `${aula['"Subject"']}-${aula['"Students Sets"']}-${aula['"Teachers"']}`;

                    // Já geramos um ID para esta chave única antes?
                    if (activityIdMap.has(classUniqueKey)) {
                        // Sim, então vamos reutilizá-lo para manter a consistência.
                        originalActivityId = activityIdMap.get(classUniqueKey);
                    } else {
                        // Não, esta é a primeira vez que vemos esta aula.
                        // Geramos um novo ID único e o armazenamos no mapa.
                        aula.activityId = `${generatedIdCounter++}`;
                        activityIdMap.set(classUniqueKey, originalActivityId);
                    }

                }
                if (!dailyGroupedActivities[aula.dia]) {
                    dailyGroupedActivities[aula.dia] = {};
                }
                if (!dailyGroupedActivities[aula.dia][aula.activityId]) {
                    dailyGroupedActivities[aula.dia][aula.activityId] = [];
                }
                dailyGroupedActivities[aula.dia][aula.activityId].push(aula);
            }

            console.log(`[DEBUG] Aulas agrupadas por dia e atividade para "${teacherName}":`, dailyGroupedActivities);


            const diasDaSemana = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];
            const weekClasses = diasDaSemana.map(day => {
                const dayActivities = dailyGroupedActivities[day] || {};
                const finalDayClasses = [];

                //console.log(`[DEBUG] dayActivities para "${teacherName}":`, dayActivities.length);

                for (const activityId in dayActivities) {
                    const activitySlots = dayActivities[activityId];
                    activitySlots.sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));

                    const firstSlot = activitySlots[0];
                    if (!firstSlot || !firstSlot.hora) continue; // Checagem de segurança

                    const lastSlot = activitySlots[activitySlots.length - 1];

                    const startTime = firstSlot.hora.split(' - ')[0];
                    const endTime = lastSlot.hora.split(' - ')[1];

                    finalDayClasses.push({
                        subject: firstSlot.disciplina,
                        size: activitySlots.length,
                        teachers: (firstSlot.professores || '').split('+').map(p => p.trim()),
                        classroom: firstSlot.sala,
                        students: (firstSlot.turmas || '').split(',').map(s => s.trim()),
                        //time: `${startTime} - ${endTime}`,
                        time: firstSlot.hora, // <-- CORREÇÃO: Use o horário original do primeiro slot

                        color: ""
                    });
                }

                finalDayClasses.sort((a, b) => a.time.localeCompare(b.time));

                return {
                    dayName: day,
                    dayClasses: finalDayClasses
                };
            });

            console.log(`[DEBUG] Estrutura 'weekClasses' final para "${teacherName}":`, JSON.stringify(weekClasses, null, 2));


            const dataObject = {
                title: teacherName,
                base: "",
                weekClasses: weekClasses,
                time: timeStructure
            };

            const mdxContent = createMdxContent(teacherName, dataObject);
            const teacherNameLowercase = teacherName.toLowerCase();
            const fileName = `${sanitizeFilename(teacherNameLowercase)}.mdx`;
            const filePath = path.join(OUTPUT_DIR, fileName);

            console.log(`[LOG] Escrevendo arquivo: ${filePath}`);
            fs.writeFileSync(filePath, mdxContent, 'utf-8');
            filesGenerated++;
        }

        console.log(`\n--- PROCESSO CONCLUÍDO ---`);
        console.log(`${filesGenerated} arquivos de professores foram gerados no diretório '${OUTPUT_DIR}'.`);

    } catch (error) {
        console.error("\n[ERRO FATAL] Ocorreu um erro durante a execução do script:", error);
    }
}

main();