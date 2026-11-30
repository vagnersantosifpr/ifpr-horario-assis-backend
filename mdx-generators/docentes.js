// Não precisa mais de MongoClient aqui, pois o 'db' virá como parâmetro
const path = require('path');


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

# {data.title}

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '30px' }}>
  
  {/* Card de Atendimento ao Aluno */}
  <div style={{
    padding: '20px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '24px' }}>👨‍🏫</span>
      <h3 style={{ margin: 0, color: 'white', fontSize: '1.25rem' }}>Atendimento ao Aluno</h3>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {data.atendimentos && data.atendimentos.length > 0 ? (
        data.atendimentos.map((item, idx) => (
          <div key={idx} style={{ background: 'rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: '600' }}>{item.dia}</span>
            <span>{item.horarios}</span>
          </div>
        ))
      ) : (
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>
          <p style={{ margin: '0 0 8px 0' }}>Esta informação deverá ser consultada na página específica.</p>
          <a href="https://ifpr.edu.br/assis-chateaubriand/menu-academico/area-do-estudante/vida-academica/atendimento-ao-estudante/" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', textDecoration: 'underline', fontWeight: 'bold' }}>
            🔗 Página de Atendimento ao Estudante
          </a>
          <p style={{ margin: '8px 0 0 0' }}>Não havendo a informação, o estudante deverá contactar o/a docente.</p>
        </div>
      )}
    </div>
  </div>

  <div style={{
    padding: '20px',
    borderRadius: '16px',
    background: 'white',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '24px' }}>ℹ️</span>
      <h3 style={{ margin: 0, color: '#1a202c', fontSize: '1.25rem' }}>Informações</h3>
    </div>
    <div style={{ fontSize: '0.9rem', color: '#4a5568' }}>
      <p><strong>Cargo:</strong> {data.teacherInfo?.role || "Professor"}</p>
      {data.teacherInfo?.notes && <p><strong>Obs:</strong> {data.teacherInfo.notes}</p>}
    </div>
  </div>
</div>

<BrowserOnly>
  {() => (
    <Grid
      title={data.title}
      weekClasses={data.weekClasses}
      time={data.time}
    />
  )}
</BrowserOnly>
`;
};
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

// --- MUDANÇA PRINCIPAL: LÓGICA DENTRO DE UMA FUNÇÃO EXPORTÁVEL ---
// A função agora recebe 'db' como um argumento.
async function gerarMdxDocentes(db, semestre) {

    console.log('[MDX Generator] Iniciando geração para DOCENTES...');
    const mdxFiles = []; // Array para guardar os resultados em memória
    const defaultDocentesFolder = 'outros';


    try {

        // --- ETAPA 1: DIAGNÓSTICO PROFUNDO DE DADOS ---
        console.log('\n--- INICIANDO DIAGNÓSTICO PROFUNDO DE DADOS DE PROFESSORES ---');
        const filtroSemestre = { semestre: semestre };
        const todosOsProfessores = await db.collection('professores').find(filtroSemestre).toArray();
        //const todosOsHorarios = await db.collection('horarios').find(filtroSemestre).toArray();
        const todosOsHorarios = await db.collection('horarios').find(filtroSemestre).sort({
            'Subject': 1,   // 3º Critério: Nome da Atividade (Para desempate)
            'Hour': 1     // 2º Critério: Hora (Fundamental para o agrupamento)
        }).toArray();


        // Cria um conjunto de nomes da coleção 'professores' (a nossa "lista oficial")
        const nomesOficiais = new Set(todosOsProfessores.map(p => p.Teacher ? p.Teacher.trim() : null).filter(Boolean));
        console.log(`\n[DIAGNÓSTICO] Encontrados ${nomesOficiais.size} nomes de professores na coleção 'professores'.`);

        // Cria um conjunto de todos os nomes individuais encontrados na coleção 'horarios'
        const nomesNosHorarios = new Set();
        todosOsHorarios.forEach(aula => {
            if (aula.Teachers && typeof aula.Teachers === 'string') {
                aula.Teachers.split('+').forEach(nome => nomesNosHorarios.add(nome.trim()));
            }
        });
        console.log(`[DIAGNÓSTICO] Encontrados ${nomesNosHorarios.size} nomes de professores individuais na coleção 'horarios'.`);

        // Compara os dois conjuntos
        const nomesQueNaoCorrespondem = [];
        for (const nome of nomesNosHorarios) {
            if (!nomesOficiais.has(nome)) {
                nomesQueNaoCorrespondem.push(nome);
            }
        }

        if (nomesQueNaoCorrespondem.length > 0) {
            console.error("\x1b[31m%s\x1b[0m", `\n[ERRO DE DADOS CRÍTICO] Os seguintes ${nomesQueNaoCorrespondem.length} nomes existem nos horários, mas NÃO na lista oficial de professores:`);
            nomesQueNaoCorrespondem.sort().forEach(nome => console.log(` -> "${nome}"`));
            console.error("\x1b[31m%s\x1b[0m", "Isso está impedindo a correspondência. Verifique os CSVs de origem para espaços, acentos ou nomes diferentes.\n");
        } else {
            console.log("\x1b[32m%s\x1b[0m", "\n[SUCESSO] Todos os nomes de professores nos horários correspondem à lista oficial. A lógica de filtragem deve funcionar.\n");
        }
        // --- FIM DO DIAGNÓSTICO ---

        // --- ETAPA 2: TENTATIVA DE GERAÇÃO DE ARQUIVOS (Lógica principal) ---

        let filesGenerated = 0;
        for (const professor of todosOsProfessores) {
            const teacherName = professor.Teacher ? professor.Teacher.trim() : null;
            if (!teacherName) continue;

            const aulasDoProfessor = todosOsHorarios.filter(aula => {
                if (!aula.Teachers || typeof aula.Teachers !== 'string') return false;
                const professoresDaAula = aula.Teachers.split('+').map(p => p.trim());
                return professoresDaAula.includes(teacherName);
            });

            if (aulasDoProfessor.length > 0) {
                console.log(`\nProcessando professor: "${teacherName}" (${aulasDoProfessor.length} aulas encontradas)`);

                // O restante da sua lógica de agrupamento e escrita de arquivo vai aqui...
                // const dailyGroupedActivities = {};
                // for (const aula of aulasDoProfessor) {
                //     if (!aula.Day || !aula.Hour) continue;
                //     const groupKey = `${aula.Subject}-${aula.Teachers}-${aula['Students Sets']}`;
                //     if (!dailyGroupedActivities[aula.Day]) dailyGroupedActivities[aula.Day] = {};
                //     if (!dailyGroupedActivities[aula.Day][groupKey]) dailyGroupedActivities[aula.Day][groupKey] = [];
                //     dailyGroupedActivities[aula.Day][groupKey].push(aula);
                // }

                // --- LÓGICA DE AGRUPAMENTO DE ATENDIMENTO AO ALUNO ---
                const atendimentos = aulasDoProfessor.filter(aula =>
                    aula.Subject && aula.Subject.includes("Atendimento ao Aluno")
                );

                // Remove atendimentos da lista de aulas que vão para a grade
                const aulasParaGrade = aulasDoProfessor.filter(aula =>
                    !aula.Subject || !aula.Subject.includes("Atendimento ao Aluno")
                );

                const diasDaSemana = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];

                // Formata os atendimentos para exibição em um Card único (sem duplicatas, em intervalo)
                const atendimentosAgrupados = diasDaSemana.map(day => {
                    const daySessions = atendimentos
                        .filter(a => a.Day === day)
                        .sort((a, b) => a.Hour.localeCompare(b.Hour));

                    if (daySessions.length === 0) return null;

                    const firstTime = daySessions[0].Hour.split(' - ')[0];
                    const lastTime = daySessions[daySessions.length - 1].Hour.split(' - ')[1];

                    const horarios = `${firstTime} às ${lastTime}`;

                    return { dia: day, horarios };
                }).filter(Boolean);

                const weekClasses = diasDaSemana.map(day => {

                    let dayActivities = aulasParaGrade.filter(aula => aula.Day === day);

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

                        const signature = `${aula.Subject}-${aula.Teachers}-${aula['Students Sets']}`;

                        if (currentBlock) {
                            const isSameSignature = currentBlock.signature === signature;
                            const isContinuous = timeIndex === (currentBlock.lastTimeIndex + 1);

                            if (isSameSignature && isContinuous) {
                                currentBlock.data.size += 1;
                                currentBlock.lastTimeIndex = timeIndex;
                                continue;
                            } else {
                                finalDayClasses.push(currentBlock.data);
                                currentBlock = null;
                            }
                        }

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

                    if (currentBlock) {
                        finalDayClasses.push(currentBlock.data);
                    }

                    return { dayName: day, dayClasses: finalDayClasses };
                });

                const dataObject = {
                    title: teacherName, base: "",
                    weekClasses: weekClasses,
                    atendimentos: atendimentosAgrupados,
                    teacherInfo: {
                        role: professor.Role || "Professor(a)",
                        notes: professor.Comments || ""
                    },
                    time: timeStructure
                };


                const mdxContent = createMdxContent(teacherName, dataObject);
                const fileName = `${sanitizeFilename(teacherName)}.mdx`;

                // 3. EM VEZ DE ESCREVER NO DISCO, ADICIONA AO ARRAY
                mdxFiles.push({
                    path: path.join('horarios_docente_mdx_mongo', fileName), // Caminho completo dentro do ZIP
                    content: mdxContent
                });

            }
        }

        console.log(`[MDX Generator] Geração para DOCENTES concluída. ${mdxFiles.length} arquivos preparados.`);
        return mdxFiles; // Retorna o array com todos os arquivos em memória


    } catch (error) {
        console.error("[MDX Generator] Erro ao gerar MDX de docentes:", error);
        throw error; // Lança o erro para a rota da API poder capturá-lo
    }
}


// 4. EXPORTAR A FUNÇÃO
module.exports = { gerarMdxDocentes };