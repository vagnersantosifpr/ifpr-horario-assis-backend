const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// --- CONFIGURAÇÃO ---
const ROOMS_CSV_PATH = './files_input/exportacao_com_novas_regras_rooms_and_buildings.csv';
const TIMETABLE_CSV_PATH = './files_input/exportacao_com_novas_regras_timetable.csv';
const OUTPUT_DIR = './files_output/horarios_salas_mdx';

// NOVO: Mapeamento de nomes de prédios para nomes de pastas.
// Adicione ou edite este objeto conforme necessário.
const blockMapping = {
    'Bloco 1': 'bloco_1',
    'Bloco 2': 'bloco_2',
    'Bloco 3': 'bloco_3', // Exemplo, caso exista
    'Bloco 4': 'bloco_4',
    'Bloco CR IFPR - Biopark': 'bloco_cr_ifpr-biopark',
    'Outros': 'outros',
    // Adicione outros prédios aqui...
};
const defaultBlockFolder = 'outros'; // Pasta para salas cujo prédio não está no mapa acima.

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

const createMdxContent = (roomName, buildingName, dataObject) => {
    const slug = `/sala/${sanitizeRoomName(roomName)}`;
    const dataString = JSON.stringify(dataObject, null, 2);
    return `---
slug: ${slug}
sidebar_label: ${roomName}
---
import { Grid } from "@site/src/components/Grid";
import BrowserOnly from "@docusaurus/BrowserOnly";

export const data = ${dataString}

# ${roomName}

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

// --- LÓGICA PRINCIPAL ---
async function main() {
    try {
        console.log('\n--- INICIANDO LEITURA DOS ARQUIVOS ---');
        const rooms = await readCsv(ROOMS_CSV_PATH, ';');
        const timetable = await readCsv(TIMETABLE_CSV_PATH, ';');

        console.log('\n[LOG] Mapeando dados do horário...');
        const horarioMapeado = timetable.map(aula => ({
            activityId: aula['Activity Id'],
            professores: aula['Teachers'],
            disciplina: aula['Subject'],
            turmas: aula['Students Sets'],
            sala: aula['Room'],
            dia: aula['Day'],
            hora: aula['Hour']
        }));
        console.log('[LOG] Mapeamento concluído.');

        console.log('\n--- INICIANDO GERAÇÃO DOS ARQUIVOS MDX PARA SALAS ---');
        let filesGenerated = 0;

        for (const [index, room] of rooms.entries()) {
            console.log(`\n[LOG] Processando linha ${index + 1} do arquivo de salas...`);

            const roomName = room.Room;
            const buildingName = room.Building;

            if (!roomName) {
                console.warn(`[AVISO] Nenhum nome de sala encontrado na linha ${index + 1}. Pulando.`);
                continue;
            }

            console.log(`[LOG] Sala encontrada: "${roomName}" | Prédio: "${buildingName}"`);

            // NOVO: Determina a subpasta de destino e a cria se necessário.
            const subfolderName = blockMapping[buildingName] || defaultBlockFolder;
            const finalOutputDir = path.join(OUTPUT_DIR, subfolderName);

            if (!fs.existsSync(finalOutputDir)) {
                fs.mkdirSync(finalOutputDir, { recursive: true });
                console.log(`[LOG] Subpasta criada: ${finalOutputDir}`);
            }
            // FIM DA NOVA LÓGICA DE PASTA

            const roomClasses = horarioMapeado.filter(aula => aula.sala === roomName);
            console.log(`[LOG] -> Foram encontradas ${roomClasses.length} entradas de aula para a sala "${roomName}".`);

            // (O resto da lógica de agrupamento de aulas permanece o mesmo)
            const dailyGroupedActivities = {};
            for (const aula of roomClasses) {
                if (!aula.dia || !aula.activityId) continue;
                if (!dailyGroupedActivities[aula.dia]) dailyGroupedActivities[aula.dia] = {};
                if (!dailyGroupedActivities[aula.dia][aula.activityId]) dailyGroupedActivities[aula.dia][aula.activityId] = [];
                dailyGroupedActivities[aula.dia][aula.activityId].push(aula);
            }

            const diasDaSemana = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];
            const weekClasses = diasDaSemana.map(day => {
                const dayActivities = dailyGroupedActivities[day] || {};
                const finalDayClasses = [];

                for (const activityId in dayActivities) {
                    const activitySlots = dayActivities[activityId];
                    activitySlots.sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
                    const firstSlot = activitySlots[0];
                    if (!firstSlot || !firstSlot.hora) continue;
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
                return { dayName: day, dayClasses: finalDayClasses };
            });

            const dataObject = {
                title: roomName,
                base: buildingName || "",
                weekClasses: weekClasses,
                time: timeStructure
            };

            const mdxContent = createMdxContent(roomName, buildingName, dataObject);
            const fileName = `${sanitizeRoomName(roomName)}.mdx`;

            // NOVO: Salva o arquivo na subpasta correta.
            const filePath = path.join(finalOutputDir, fileName);

            console.log(`[LOG] Escrevendo arquivo: ${filePath}`);
            fs.writeFileSync(filePath, mdxContent, 'utf-8');
            filesGenerated++;
        }

        console.log(`\n--- PROCESSO CONCLUÍDO ---`);
        console.log(`${filesGenerated} arquivos de salas foram gerados nos diretórios dentro de '${OUTPUT_DIR}'.`);

    } catch (error) {
        console.error("\n[ERRO FATAL] Ocorreu um erro durante a execução do script:", error);
    }
}

main();