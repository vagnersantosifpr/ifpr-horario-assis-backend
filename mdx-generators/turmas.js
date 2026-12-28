// Não precisa mais de MongoClient aqui, pois o 'db' virá como parâmetro
const path = require('path');

// Suas funções auxiliares e constantes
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

// --- MUDANÇA PRINCIPAL: LÓGICA DENTRO DE UMA FUNÇÃO EXPORTÁVEL ---
// A função agora recebe 'db' como um argumento.
async function gerarMdxTurmas(db, semestref, campusId = 'assis-chateaubriand') {
    console.log(`[MDX Generator] Iniciando geração para TURMAS (Semestre: ${semestref}, Campus: ${campusId})...`);
    const mdxFiles = []; // Array para guardar os resultados em memória
    const defaultCourseFolder = 'outros';

    try {
        const isAssis = !campusId || campusId === 'assis-chateaubriand';
        const filtroSemestre = isAssis
            ? { semestre: semestref, $or: [{ campusId: 'assis-chateaubriand' }, { campusId: { $exists: false } }] }
            : { semestre: semestref, campusId };

        // 1. OBTER DADOS DO MONGODB (Lógica idêntica ao script original)
        const turmasUnicas = await db.collection('horarios').distinct('Students Sets', filtroSemestre);

        const todosOsHorarios = await db.collection('horarios').find(filtroSemestre).sort({
            'Subject': 1,   // 3º Critério: Nome da Atividade (Para desempate)
            'Hour': 1     // 2º Critério: Hora (Fundamental para o agrupamento)
        }).toArray();
        console.log(`[MDX Generator] Encontradas ${turmasUnicas.length} turmas/grupos para processar.`);

        for (const studentSetName of turmasUnicas) {
            if (!studentSetName) continue;

            // Lógica para determinar a subpasta
            const match = studentSetName.toLowerCase().match(/^([a-z_]+)/);
            const courseBase = match ? match[1].replace(/_/g, '') : '';
            const subfolderName = courseBase || defaultCourseFolder;

            // 2. FILTRAR E PROCESSAR (Lógica idêntica ao script original)
            const aulasDaTurma = todosOsHorarios.filter(aula => aula['Students Sets'] === studentSetName);


            // NOVO: Adiciona a verificação para pular turmas sem aulas.
            if (aulasDaTurma.length === 0) {
                console.warn(`\x1b[33m%s\x1b[0m`, ` -> [AVISO] A turma "${studentSetName}" não possui aulas alocadas e será ignorada.`);
                continue; // Pula para a próxima iteração do loop
            }


            // const dailyGroupedActivities = {};
            // for (const aula of aulasDaTurma) {
            //     if (!aula.Day || !aula.Hour) continue;
            //     const groupKey = `${aula.Subject}-${aula.Teachers}-${aula['Students Sets']}`;
            //     if (!dailyGroupedActivities[aula.Day]) dailyGroupedActivities[aula.Day] = {};
            //     if (!dailyGroupedActivities[aula.Day][groupKey]) dailyGroupedActivities[aula.Day][groupKey] = [];
            //     dailyGroupedActivities[aula.Day][groupKey].push(aula);
            // }

            const diasDaSemana = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];


            // const weekClasses = diasDaSemana.map(day => {
            //     const dayActivities = dailyGroupedActivities[day] || {};
            //     const finalDayClasses = [];
            //     // CORREÇÃO: O loop deve ser sobre 'groupKey', não 'activityId'
            //     for (const groupKey in dayActivities) {
            //         const activitySlots = dayActivities[groupKey];
            //         activitySlots.sort((a, b) => (a.Hour || '').localeCompare(b.Hour || ''));
            //         const firstSlot = activitySlots[0];
            //         if (!firstSlot || !firstSlot.Hour) continue;

            //         finalDayClasses.push({
            //             subject: firstSlot.Subject,
            //             size: activitySlots.length,
            //             teachers: (firstSlot.Teachers || '').split('+').map(p => p.trim()),
            //             classroom: sanitizeRoomName(firstSlot.Room),
            //             students: (firstSlot['Students Sets'] || '').split(',').map(s => s.trim()),
            //             time: firstSlot.Hour,
            //             color: ""
            //         });
            //     }
            //     finalDayClasses.sort((a, b) => a.time.localeCompare(b.time));
            //     return { dayName: day, dayClasses: finalDayClasses };
            // });

            const weekClasses = diasDaSemana.map(day => {
                // 1. Filtra apenas as aulas deste dia para esta turma
                let dayActivities = aulasDaTurma.filter(aula => aula.Day === day);

                // 2. ORDENA as atividades pelo horário (índice no timeStructure).
                // Essencial para agrupar blocos contínuos corretamente.
                dayActivities.sort((a, b) => {
                        const indexA = timeStructure.findIndex(t => t.time === a.Hour);
                        const indexB = timeStructure.findIndex(t => t.time === b.Hour);
                        return indexA - indexB;
                    });


                const finalDayClasses = [];
                let currentBlock = null;

                for (const aula of dayActivities) {
                    // Pega o índice numérico do horário
                    const timeIndex = timeStructure.findIndex(t => t.time === aula.Hour);
                    if (timeIndex === -1) continue;

                    // Cria assinatura única: Disciplina + Professor + Sala
                    // Se a sala mudar no meio da aula, deve quebrar o bloco, por isso incluímos Room.
                    const signature = `${aula.Subject}-${aula.Teachers}-${aula.Room}`;

                    if (currentBlock) {
                        const isSameSignature = currentBlock.signature === signature;
                        // Verifica se é o horário imediatamente seguinte (index + 1)
                        const isContinuous = timeIndex === (currentBlock.lastTimeIndex + 1);

                        if (isSameSignature && isContinuous) {
                            // Continuação da mesma aula: aumenta o tamanho
                            currentBlock.data.size += 1;
                            currentBlock.lastTimeIndex = timeIndex;
                            continue;
                        } else {
                            // Quebra de sequência (horário distante ou disciplina diferente)
                            finalDayClasses.push(currentBlock.data);
                            currentBlock = null;
                        }
                    }

                    // Inicia novo bloco
                    currentBlock = {
                        signature: signature,
                        lastTimeIndex: timeIndex,
                        data: {
                            subject: aula.Subject,
                            size: 1,
                            teachers: (aula.Teachers || '').split('+').map(p => p.trim()),
                            classroom: sanitizeRoomName(aula.Room),
                            students: (aula['Students Sets'] || '').split(',').map(s => s.trim()),
                            time: aula.Hour,
                            color: ""
                        }
                    };
                }

                // Adiciona o último bloco pendente, se houver
                if (currentBlock) {
                    finalDayClasses.push(currentBlock.data);
                }

                return { dayName: day, dayClasses: finalDayClasses };
            });

            // --- FIM DA NOVA LÓGICA ---

            const dataObject = {
                title: studentSetName,
                base: courseBase.toUpperCase(),
                weekClasses: weekClasses,
                time: timeStructure
            };

            const mdxContent = createMdxContent(studentSetName, dataObject);
            const fileName = `${sanitizeName(studentSetName)}.mdx`;

            // 3. EM VEZ DE ESCREVER NO DISCO, ADICIONA AO ARRAY
            mdxFiles.push({
                path: path.join('horarios_turmas_mdx_mongo', subfolderName, fileName), // Caminho completo dentro do ZIP
                content: mdxContent
            });
        }

        console.log(`[MDX Generator] Geração para TURMAS concluída. ${mdxFiles.length} arquivos preparados.`);
        return mdxFiles; // Retorna o array com todos os arquivos em memória

    } catch (error) {
        console.error("[MDX Generator] Erro ao gerar MDX de turmas:", error);
        throw error; // Lança o erro para a rota da API poder capturá-lo
    }
}

// 4. EXPORTAR A FUNÇÃO
module.exports = { gerarMdxTurmas };