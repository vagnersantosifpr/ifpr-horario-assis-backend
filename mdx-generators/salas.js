const path = require('path');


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

async function gerarMdxSalas(db, semestre, campusId = 'assis-chateaubriand') {
    console.log(`[MDX Generator] Iniciando geração para SALAS (Semestre: ${semestre}, Campus: ${campusId})...`);
    const mdxFiles = []; // Array para guardar os resultados em memória
    const defaultRoomFolder = 'bloco_cr_ifpr-biopark';


    try {
        // 1. OBTER DADOS DO MONGODB isolados por campus
        const isAssis = !campusId || campusId === 'assis-chateaubriand';
        const filtroSemestre = isAssis
            ? { semestre: semestre, $or: [{ campusId: 'assis-chateaubriand' }, { campusId: { $exists: false } }] }
            : { semestre: semestre, campusId };
        const todosOsHorarios = await db.collection('horarios').find(filtroSemestre).sort({
            'Subject': 1,   // 3º Critério: Nome da Atividade (Para desempate)
            'Hour': 1     // 2º Critério: Hora (Fundamental para o agrupamento)
        }).toArray();
        const salasInfo = await db.collection('salas').find(filtroSemestre).toArray();

        // --- LÓGICA DE MAPEAMENTO CORRIGIDA E ROBUSTA ---

        function escapeRegex(str) {
            return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }


        // 1. Cria o mapa de prédios com chaves completas.
        const mapaDePredios = new Map();
        const mapaDePrediosLower = new Map();
        const mapaPartesBancoLower = new Map();

        // salasInfo.forEach(sala => {
        //     if (sala.Room) {
        //         mapaDePredios.set(sala.Room.trim(), sala.Building);
        //     }
        // });

        salasInfo.forEach(sala => {
            if (sala.Room && sala.Building) {
                const roomClean = sala.Room.trim();
                const buildingClean = sala.Building.trim();

                if (!buildingClean) return;

                mapaDePredios.set(roomClean, buildingClean);
                mapaDePrediosLower.set(roomClean.toLowerCase(), buildingClean);

                if (roomClean.includes('/')) {
                    roomClean.split('/').forEach(parte => {
                        const parteLower = parte.trim().toLowerCase();
                        if (parteLower && !mapaPartesBancoLower.has(parteLower)) {
                            mapaPartesBancoLower.set(parteLower, buildingClean);
                        }
                    });
                }
            }
        });


        // Função auxiliar para busca exata (exata -> case-insensitive -> partes do banco)
        function buscarExato(termo) {
            if (!termo) return "";

            if (mapaDePredios.has(termo)) {
                return mapaDePredios.get(termo);
            }

            const termoLower = termo.toLowerCase();
            if (mapaDePrediosLower.has(termoLower)) {
                return mapaDePrediosLower.get(termoLower);
            }

            if (mapaPartesBancoLower.has(termoLower)) {
                return mapaPartesBancoLower.get(termoLower);
            }

            return "";
        }


        const entradasOrdenadas = [...mapaDePredios.entries()].sort((a, b) => b[0].length - a[0].length);

        function buscarParcial(termo) {
            if (!termo) return "";
            const termoLower = termo.toLowerCase();
            const regexTermo = new RegExp(`(?:^|[\\s/])${escapeRegex(termoLower)}(?:$|[\\s/])`);

            for (const [nomeCompletoSala, predio] of entradasOrdenadas) {
                const nomeSalaLower = nomeCompletoSala.toLowerCase();
                const regexBanco = new RegExp(`(?:^|[\\s/])${escapeRegex(nomeSalaLower)}(?:$|[\\s/])`);

                if (regexTermo.test(nomeSalaLower) || regexBanco.test(termoLower)) {
                    return predio;
                }
            }

            return "";
        }


        // 2. Função de busca inteligente: separa por "/" e testa correspondências na ordem correta
                function encontrarPredio(nomeSalaHorario) {
            if (!nomeSalaHorario) return "";
            const salaLimpa = nomeSalaHorario.trim();

            // Força a relação para o prédio do Biopark
            if (salaLimpa.includes("CR Toledo") || salaLimpa.includes("Biopark")) {
                return "Bloco CR IFPR - Biopark";
            }

            // Tentativa 1: Correspondência exata com o nome completo
            const predioExatoCompleto = buscarExato(salaLimpa);
            if (predioExatoCompleto) {
                return predioExatoCompleto;
            }

            // Separa a string caso seja composta por "/" (ex: "Sala 3-2 / Laboratório de Desenho Técnico")
            const partes = salaLimpa.includes('/')
                ? salaLimpa.split('/').map(p => p.trim()).filter(Boolean)
                : [];

            // Tentativa 2: Correspondência exata em cada parte separada por "/"
            for (const parte of partes) {
                const predioDaParte = buscarExato(parte);
                if (predioDaParte) {
                    return predioDaParte;
                }
            }

            // Tentativa 3: Correspondência parcial segura nas partes
            for (const parte of partes) {
                const predioParcialParte = buscarParcial(parte);
                if (predioParcialParte) {
                    return predioParcialParte;
                }
            }

            // Tentativa 4: Correspondência parcial segura no nome completo
            const predioParcialCompleto = buscarParcial(salaLimpa);
            if (predioParcialCompleto) {
                return predioParcialCompleto;
            }

            // Tentativa 5 (Fallback pelo padrão de nomenclatura):
            // "Sala 5-2" -> Bloco 2 | "Sala 3-2 / Laboratório..." -> Bloco 2 | "Bloco 04" -> Bloco 4
            const matchSalaBloco = salaLimpa.match(/\bsala\s+\d+\s*-\s*0*(\d+)\b/i);
            if (matchSalaBloco) {
                return `Bloco ${parseInt(matchSalaBloco[1], 10)}`;
            }

            const matchBloco = salaLimpa.match(/\bbloco\s+0*(\d+)\b/i);
            if (matchBloco) {
                return `Bloco ${parseInt(matchBloco[1], 10)}`;
            }

            return "";
        }


        // 2. Função de busca inteligente: encontra o prédio mesmo com nomes de sala parciais.
        function encontrarPredioFuncaoAntiga(nomeSalaHorario) {
            if (!nomeSalaHorario) return "";

            // Força a relação da sala específica para o prédio do Biopark
            if (nomeSalaHorario.includes("CR Toledo")) {
                return "Bloco CR IFPR - Biopark";
            }

            if (nomeSalaHorario.includes("Biopark")) {
                return "Bloco CR IFPR - Biopark";
            }

            // Tentativa 1: Busca por correspondência exata (mais rápido)
            if (mapaDePredios.has(nomeSalaHorario)) {
                return mapaDePredios.get(nomeSalaHorario);
            }

            // Tentativa 2: Busca por correspondência parcial (se a exata falhar)
            for (const [nomeCompletoSala, predio] of mapaDePredios.entries()) {
                if (nomeCompletoSala.includes(nomeSalaHorario)) {
                    return predio;
                }
            }

            return ""; // Retorna vazio se não encontrar nada
        }

        // 3. Pega as salas únicas dos horários
        const salasComAulas = [...new Set(todosOsHorarios.map(aula => aula.Room ? aula.Room.trim() : null).filter(Boolean))];
        console.log(`Encontradas ${salasComAulas.length} salas únicas com aulas agendadas.`);

        let filesGenerated = 0;

        for (const roomName of salasComAulas) {
            console.log(`\nProcessando sala: ${roomName}`);

            // 4. Usa a função de busca inteligente para encontrar o prédio
            const buildingName = encontrarPredio(roomName);

            if (!buildingName) {
                console.warn(`\x1b[33m%s\x1b[0m`, ` -> AVISO: Prédio não encontrado para a sala "${roomName}". Será colocado em 'outros'.`);
            } else if (!blockMapping[buildingName]) {
                console.warn(`\x1b[33m%s\x1b[0m`, ` -> AVISO: O prédio "${buildingName}" (sala "${roomName}") não existe no blockMapping. Será colocado em 'outros'.`);
            }

            const subfolderName = blockMapping[buildingName] || defaultBlockFolder;

            const aulasNaSala = todosOsHorarios.filter(aula => aula.Room && aula.Room.trim() === roomName);
            if (aulasNaSala.length === 0) continue;

            // O restante da lógica de agrupamento e criação de arquivo permanece o mesmo...
            // const dailyGroupedActivities = {};
            // for (const aula of aulasNaSala) {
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
            //     for (const groupKey in dayActivities) {
            //         const activitySlots = dayActivities[groupKey];
            //         activitySlots.sort((a, b) => (a.Hour || '').localeCompare(b.Hour || ''));
            //         const firstSlot = activitySlots[0];
            //         if (!firstSlot || !firstSlot.Hour) continue;

            //         finalDayClasses.push({
            //             subject: firstSlot.Subject,
            //             size: activitySlots.length,
            //             teachers: (firstSlot.Teachers || '').split('+').map(p => p.trim()),
            //             classroom: firstSlot.Room,
            //             students: (firstSlot['Students Sets'] || '').split(',').map(s => s.trim()),
            //             time: firstSlot.Hour,
            //             color: ""
            //         });
            //     }
            //     finalDayClasses.sort((a, b) => a.time.localeCompare(b.time));
            //     return { dayName: day, dayClasses: finalDayClasses };
            // });

            const weekClasses = diasDaSemana.map(day => {
                // 1. Filtra as aulas do dia nesta sala
                let dayActivities = aulasNaSala.filter(aula => aula.Day === day);

                // 2. ORDENA as atividades pelo horário. Essencial.

                dayActivities.sort((a, b) => {
                    const indexA = timeStructure.findIndex(t => t.time === a.Hour);
                    const indexB = timeStructure.findIndex(t => t.time === b.Hour);
                    return indexA - indexB;
                });

                const finalDayClasses = [];
                let currentBlock = null;

                for (const aula of dayActivities) {
                    const timeIndex = timeStructure.findIndex(t => t.time === aula.Hour);
                    if (timeIndex === -1) continue;

                    // Assinatura para salas: Disciplina + Professor + Turma
                    // Se mudar o professor ou a turma na mesma sala, deve quebrar o bloco visualmente?
                    // Geralmente sim, para mostrar a troca de aula.
                    const sub = (aula.Subject || "").trim();
                    const teach = (aula.Teachers || "").trim();
                    const turma = (aula['Students Sets'] || "").trim();
                    const signature = `${sub}|${teach}|${turma}`;


                    if (currentBlock) {
                        const isSameSignature = currentBlock.signature === signature;
                        const isContinuous = timeIndex === (currentBlock.lastTimeIndex + 1);



                        if (isSameSignature && isContinuous) {
                            // Continua o bloco existente
                            currentBlock.data.size += 1;
                            currentBlock.lastTimeIndex = timeIndex;
                            continue;
                        } else {
                            // Fecha o bloco anterior e prepara um novo
                            finalDayClasses.push(currentBlock.data);
                            currentBlock = null;
                        }
                    }

                    // Inicia novo bloco
                    currentBlock = {
                        signature: signature,
                        lastTimeIndex: timeIndex,
                        data: {
                            subject: sub,
                            size: 1,
                            teachers: teach.split('+').map(p => p.trim()),
                            classroom: roomName, // Nome da sala (já estamos no arquivo da sala, mas mantemos a estrutura)
                            students: turma.split(',').map(s => s.trim()),
                            time: aula.Hour,
                            color: ""
                        }
                    };
                }

                // Adiciona o último bloco pendente
                if (currentBlock) {
                    finalDayClasses.push(currentBlock.data);
                }

                return { dayName: day, dayClasses: finalDayClasses };
            });

            // --- FIM DA NOVA LÓGICA ---

            const dataObject = {
                title: roomName,
                base: buildingName || "",
                weekClasses: weekClasses,
                time: timeStructure
            };

            const mdxContent = createMdxContent(roomName, buildingName, dataObject);
            const fileName = `${sanitizeRoomName(roomName)}.mdx`;

            // 3. EM VEZ DE ESCREVER NO DISCO, ADICIONA AO ARRAY
            mdxFiles.push({
                path: path.join('horarios_salas_mdx_mongo', subfolderName, fileName), // Caminho completo dentro do ZIP
                content: mdxContent
            });
        }

        console.log(`[MDX Generator] Geração para SALAS concluída. ${mdxFiles.length} arquivos preparados.`);
        return mdxFiles; // Retorna o array com todos os arquivos em memória

    } catch (error) {
        console.error("[MDX Generator] Erro ao gerar MDX de salas:", error);
        throw error; // Lança o erro para a rota da API poder capturá-lo
    }
}



// 4. EXPORTAR A FUNÇÃO
module.exports = { gerarMdxSalas };