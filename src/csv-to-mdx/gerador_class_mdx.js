const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// --- CONFIGURAÇÃO ---
const STUDENTS_CSV_PATH = './files_input/exportacao_com_novas_regras_students.csv';
const TIMETABLE_CSV_PATH = './files_input/exportacao_com_novas_regras_timetable.csv';
const OUTPUT_DIR = './files_output/horarios_turmas_mdx';

// NOVO: Pasta padrão para turmas que não tiverem uma sigla de curso definida.
const defaultCourseFolder = 'outros';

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

function sanitizeName(name) {
    if (typeof name !== 'string' || !name) return '';
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôö]/g, 'o').replace(/[úùûü]/g, 'u').replace(/[ç]/g, 'c').replace(/[^a-z0-9_-]/g, '');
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

const createMdxContent = (studentSetName, dataObject) => {
    const slug = `/turma/${sanitizeName(studentSetName)}`;
    const dataString = JSON.stringify(dataObject, null, 2);
    return `---
slug: ${slug}
sidebar_label: ${studentSetName}
---
import { Grid } from "@site/src/components/Grid";
import BrowserOnly from "@docusaurus/BrowserOnly";

export const data = ${dataString}

# ${studentSetName}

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
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv({
                separator,
                mapHeaders: ({ header }) => header.trim().replace(/\ufeff/g, '').replace(/"/g, '')
            }))
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

function extractCourseBase(comment) {
    if (!comment) return "";
    const match = comment.match(/- (\w+)$/);
    return match ? match[1] : "";
}

// --- LÓGICA PRINCIPAL ---
async function main() {
    try {
        if (!fs.existsSync(OUTPUT_DIR)) {
            fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        }

        console.log('Lendo arquivos CSV...');
        const studentsData = await readCsv(STUDENTS_CSV_PATH, ';');
        const timetable = await readCsv(TIMETABLE_CSV_PATH, ';');

        const horarioMapeado = timetable.map(aula => ({
            activityId: aula['Activity Id'],
            professores: aula['Teachers'],
            disciplina: aula['Subject'],
            turmas: aula['Students Sets'],
            sala: sanitizeRoomName(aula['Room']),
            dia: aula['Day'],
            hora: aula['Hour']
        }));

        const studentSets = new Map();
        studentsData.forEach(row => {
            const year = row.Year;
            const group = row.Group;
            const comment = row.Comments;

            if (year && !studentSets.has(year)) {
                studentSets.set(year, { name: year, comment });
            }
            if (group && !studentSets.has(group)) {
                studentSets.set(group, { name: group, comment });
            }
        });

        const uniqueStudentSets = Array.from(studentSets.values());
        console.log(`Encontradas ${uniqueStudentSets.length} turmas/grupos únicos para processar.`);

        for (const studentSet of uniqueStudentSets) {
            const studentSetName = studentSet.name;
            if (!studentSetName) continue;

            // NOVO: Determina a subpasta de destino
            const courseBase = extractCourseBase(studentSet.comment);
            const subfolderName = courseBase ? courseBase.toLowerCase() : defaultCourseFolder;
            const finalOutputDir = path.join(OUTPUT_DIR, subfolderName);

            // NOVO: Cria a subpasta se ela não existir
            if (!fs.existsSync(finalOutputDir)) {
                fs.mkdirSync(finalOutputDir, { recursive: true });
                console.log(`[LOG] Subpasta criada: ${finalOutputDir}`);
            }

            // (O resto da lógica de filtrar e agrupar as aulas continua igual)
            const studentSetClasses = horarioMapeado.filter(aula =>
                aula.turmas && aula.turmas.split(',').map(s => s.trim()).includes(studentSetName)
            );

            const dailyGroupedActivities = {};
            for (const aula of studentSetClasses) {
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
                title: studentSetName,
                base: courseBase,
                weekClasses: weekClasses,
                time: timeStructure
            };

            const mdxContent = createMdxContent(studentSetName, dataObject);
            const fileName = `${sanitizeName(studentSetName)}.mdx`;

            // NOVO: Monta o caminho final do arquivo dentro da subpasta correta
            const filePath = path.join(finalOutputDir, fileName);

            fs.writeFileSync(filePath, mdxContent, 'utf-8');
        }

        console.log(`\nProcesso concluído! ${uniqueStudentSets.length} arquivos .mdx foram gerados em suas respectivas subpastas.`);

    } catch (error) {
        console.error("\nOcorreu um erro durante a execução do script:", error);
    }
}

main();