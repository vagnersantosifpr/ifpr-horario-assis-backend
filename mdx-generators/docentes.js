/**
 * mdx-generators/docentes.js
 * Gerador de arquivos MDX para Professores/Docentes compatível com o Docusaurus
 */

const path = require('path');

const STANDARD_TIME_SLOTS = [
  { time: '07:30 - 08:20', size: 50 },
  { time: '08:20 - 09:10', size: 50 },
  { time: '09:25 - 10:15', size: 50 },
  { time: '10:15 - 11:05', size: 50 },
  { time: '11:05 - 11:55', size: 50 },
  { time: '13:10 - 14:00', size: 50 },
  { time: '14:00 - 14:50', size: 50 },
  { time: '15:05 - 15:55', size: 50 },
  { time: '15:55 - 16:45', size: 50 },
  { time: '16:45 - 17:35', size: 50 },
  { time: '17:35 - 19:00', size: 50 },
  { time: '19:00 - 19:50', size: 50 },
  { time: '19:50 - 20:40', size: 50 },
  { time: '21:00 - 21:50', size: 50 },
  { time: '21:50 - 22:40', size: 50 },
];

const WEEKDAYS = [
  'Segunda-Feira',
  'Terça-Feira',
  'Quarta-Feira',
  'Quinta-Feira',
  'Sexta-Feira',
];

const slugifyName = (value) =>
  (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'a_definir';

const isConsecutiveSlot = (t1, t2) => {
  const i1 = STANDARD_TIME_SLOTS.findIndex((s) => s.time === t1);
  const i2 = STANDARD_TIME_SLOTS.findIndex((s) => s.time === t2);
  return i1 !== -1 && i2 === i1 + 1;
};

/**
 * Gera o conteúdo do arquivo .mdx de um docente
 * @param {string} teacherName Nome do docente
 * @param {Array} teacherAulas Lista de aulas do docente no semestre
 * @param {Object} docenteInfo Dados completos (cargo, email, siape, etc.)
 */
function gerarDocenteMdx(teacherName, teacherAulas = [], docenteInfo = null) {
  const byDayMap = {};
  WEEKDAYS.forEach((d) => {
    byDayMap[d] = [];
  });

  // Filtra atendimentos para o card de topo e aulas normais para a grade
  const isAtendimento = (aula) => {
    const subj = (aula.disciplina || aula.Subject || '').toString().toLowerCase();
    return subj.includes('atendimento ao aluno');
  };

  const atendimentosAulas = (teacherAulas || []).filter(isAtendimento);
  const aulasParaGrade = (teacherAulas || []).filter((aula) => !isAtendimento(aula));

  aulasParaGrade.forEach((aula) => {
    const day = aula.dia || aula.Day;
    const hour = aula.hora || aula.Hour;
    if (!day || day === 'A definir' || !hour || hour === 'A definir') return;
    if (!byDayMap[day]) byDayMap[day] = [];
    byDayMap[day].push(aula);
  });

  const weekClasses = WEEKDAYS.map((dayName) => {
    const rawList = byDayMap[dayName] || [];
    rawList.sort((a, b) => {
      const hA = a.hora || a.Hour;
      const hB = b.hora || b.Hour;
      const idxA = STANDARD_TIME_SLOTS.findIndex((s) => s.time === hA);
      const idxB = STANDARD_TIME_SLOTS.findIndex((s) => s.time === hB);
      return (idxA !== -1 ? idxA : 99) - (idxB !== -1 ? idxB : 99);
    });

    const dayClasses = [];
    rawList.forEach((aula) => {
      const subject = aula.disciplina || aula.Subject || '';
      const classroom = slugifyName(aula.sala || aula.Room || 'a_definir');
      const students = [aula.turma || aula['Students Sets'] || ''].filter(Boolean);
      const time = aula.hora || aula.Hour || '';
      const teachers = (aula.professores || aula.Teachers || '')
        .split('+')
        .map((t) => t.trim())
        .filter(Boolean);

      const prev = dayClasses[dayClasses.length - 1];
      const isConsecutive =
        prev &&
        prev.subject === subject &&
        prev.classroom === classroom &&
        JSON.stringify(prev.students) === JSON.stringify(students) &&
        isConsecutiveSlot(prev.lastTime, time);

      if (isConsecutive) {
        prev.size += 1;
        prev.lastTime = time;
      } else {
        dayClasses.push({
          subject,
          size: 1,
          teachers: teachers.length > 0 ? teachers : [teacherName],
          classroom,
          students,
          time,
          color: '',
          lastTime: time,
        });
      }
    });

    dayClasses.forEach((c) => {
      delete c.lastTime;
    });

    return {
      dayName,
      dayClasses,
    };
  });

  const role =
    docenteInfo?.funcao && docenteInfo.funcao !== 'Nenhuma'
      ? docenteInfo.funcao
      : (docenteInfo?.role || 'Professor(a)');
  const notes = docenteInfo?.email || docenteInfo?.notes || '';
  const area = docenteInfo?.area || '';
  const macroarea = docenteInfo?.macroarea || docenteInfo?.macroArea || '';

  // Determina atendimentos ao aluno (aulas marcadas como atendimento ou objeto cadastrado)
  let atendimentos = [];
  if (atendimentosAulas.length > 0) {
    atendimentos = WEEKDAYS.map((day) => {
      const daySessions = atendimentosAulas
        .filter((a) => (a.dia || a.Day) === day)
        .sort((a, b) => (a.hora || a.Hour || '').localeCompare(b.hora || b.Hour || ''));
      if (daySessions.length === 0) return null;
      const first = (daySessions[0].hora || daySessions[0].Hour || '').split(' - ')[0];
      const last = (daySessions[daySessions.length - 1].hora || daySessions[daySessions.length - 1].Hour || '').split(' - ')[1];
      return { dia: day, horarios: `${first} às ${last}` };
    }).filter(Boolean);
  } else if (Array.isArray(docenteInfo?.atendimentos) && docenteInfo.atendimentos.length > 0) {
    atendimentos = docenteInfo.atendimentos;
  }

  const dataPayload = {
    title: teacherName,
    base: '',
    weekClasses,
    atendimentos,
    teacherInfo: {
      role,
      notes,
      area,
      macroarea,
    },
    time: STANDARD_TIME_SLOTS,
  };

  const safeLabel = String(teacherName || '').replace(/'/g, "''");

  return `---
sidebar_label: '${safeLabel}'
---

import { Grid } from "@site/src/components/Grid";
import BrowserOnly from "@docusaurus/BrowserOnly";

export const data = ${JSON.stringify(dataPayload, null, 2)}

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
      {data.teacherInfo?.area && <p><strong>Área:</strong> {data.teacherInfo.area}</p>}
      {data.teacherInfo?.macroarea && <p><strong>Macroárea:</strong> {data.teacherInfo.macroarea}</p>}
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
}

/**
 * Gera todos os arquivos MDX para os docentes do semestre em memória para download em ZIP
 * @param {object} db Conexão com o banco MongoDB
 * @param {string} semestre Ex: "2026.1"
 * @param {string} [campusId] Ex: "assis-chateaubriand"
 * @returns {Promise<Array<{ path: string, content: string }>>}
 */
async function gerarMdxDocentes(db, semestre, campusId = 'assis-chateaubriand', options = {}) {
  const isAssis = !campusId || campusId === 'assis-chateaubriand';
  const baseFolder = options.subfolder
    ? path.posix.join(String(options.subfolder).replace(/[^a-zA-Z0-9._-]/g, '_'), 'professor')
    : 'professor';

  console.log(`[MDX Generator] Iniciando geração para DOCENTES (Semestre: ${semestre}, Campus: ${campusId})...`);
  const mdxFiles = [];

  try {
    const normalizeKey = (str) =>
      (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();

    // 1. Carrega dados complementares da coleção 'docentes_info' isolada por campus
    const docentesInfoMap = new Map();
    try {
      const infoFilter = isAssis
        ? {
            $or: [
              { campusId: 'assis-chateaubriand' },
              { campusId: { $exists: false } }
            ]
          }
        : { campusId };

      const infoDocs = await db.collection('docentes_info').find(infoFilter).toArray();

      infoDocs.forEach(d => {
        if (d.nome) docentesInfoMap.set(normalizeKey(d.nome), d);
        if (d.Teacher) docentesInfoMap.set(normalizeKey(d.Teacher), d);
      });
      console.log(`[MDX Generator] Carregados ${docentesInfoMap.size} registros de docentes_info.`);
    } catch (err) {
      console.warn('[MDX Generator] Aviso ao consultar docentes_info:', err.message);
    }

    // 2. Filtro de horários e professores isolado por campus
    const filtro = isAssis
      ? { semestre, $or: [{ campusId: 'assis-chateaubriand' }, { campusId: { $exists: false } }] }
      : { semestre, campusId };

    const todosOsProfessores = await db.collection('professores').find(filtro).toArray();
    const todosOsHorarios = await db.collection('horarios').find(filtro).sort({
      'Subject': 1,
      'Hour': 1
    }).toArray();

    // 3. Obtém conjunto de nomes oficiais de professores
    const nomesProfessores = new Set();
    todosOsProfessores.forEach(p => {
      const n = p.Teacher || p.nome;
      if (n) nomesProfessores.add(n.trim());
    });

    if (nomesProfessores.size === 0) {
      todosOsHorarios.forEach(aula => {
        if (aula.Teachers && typeof aula.Teachers === 'string') {
          aula.Teachers.split('+').forEach(n => nomesProfessores.add(n.trim()));
        }
      });
    }

    console.log(`[MDX Generator] ${nomesProfessores.size} professores encontrados para processamento.`);

    // 4. Gera arquivo MDX individual para cada docente
    for (const teacherName of nomesProfessores) {
      if (!teacherName) continue;

      const aulasDoProfessor = todosOsHorarios.filter(aula => {
        if (!aula.Teachers || typeof aula.Teachers !== 'string') return false;
        const profs = aula.Teachers.split('+').map(p => p.trim());
        return profs.includes(teacherName);
      });

      if (aulasDoProfessor.length === 0) continue;

      const docenteInfo = docentesInfoMap.get(normalizeKey(teacherName)) || null;
      const mdxContent = gerarDocenteMdx(teacherName, aulasDoProfessor, docenteInfo);
      const fileName = `${slugifyName(teacherName)}.mdx`;

      mdxFiles.push({
        path: path.posix.join(baseFolder, fileName),
        content: mdxContent
      });
    }

    console.log(`[MDX Generator] Geração para DOCENTES concluída: ${mdxFiles.length} arquivos gerados.`);
    return mdxFiles;
  } catch (error) {
    console.error('[MDX Generator] Erro ao gerar MDX de docentes:', error);
    throw error;
  }
}

module.exports = {
  gerarDocenteMdx,
  slugifyName,
  STANDARD_TIME_SLOTS,
  WEEKDAYS,
  gerarMdxDocentes,
  sanitizeFilename: slugifyName
};