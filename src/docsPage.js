// src/docsPage.js
// Documentação interativa completa da API IFPR Horários FET para desenvolvedores de frontend

const API_CATALOG = [
    // --- SISTEMA ---
    {
        category: 'Sistema',
        method: 'GET',
        path: '/api/health',
        auth: 'Pública',
        summary: 'Verifica se a API está online, tempo de atividade (uptime) e timestamp do servidor.',
        query: [],
        headers: [],
        body: null,
        response: {
            status: 'ok',
            message: 'Serviço ativo.',
            uptime: 124.53,
            timestamp: '2026-12-06T09:00:00.000Z'
        },
        testUrl: '/api/health'
    },
    {
        category: 'Sistema',
        method: 'GET',
        path: '/api/test',
        auth: 'Pública',
        summary: 'Endpoint simples de smoke-test para verificar conectividade básica.',
        query: [],
        headers: [],
        body: null,
        response: { message: 'Parabéns! A API está funcionando!' },
        testUrl: '/api/test'
    },
    {
        category: 'Sistema',
        method: 'GET',
        path: '/api/docs',
        auth: 'Pública',
        summary: 'Retorna em JSON o catálogo estruturado de endpoints, políticas de CORS e requisitos de autenticação.',
        query: [],
        headers: [],
        body: null,
        response: { service: 'IFPR Horários FET Backend', totalEndpoints: 49, endpoints: [] },
        testUrl: '/api/docs'
    },
    {
        category: 'Sistema',
        method: 'GET',
        path: '/api/manual',
        auth: 'Pública',
        summary: 'Retorna o Manual Completo de Integração Frontend em Markdown (use ?download=1 para baixar como arquivo MANUAL_FRONTEND_API.md).',
        query: ['download=1 (opcional para download)'],
        headers: [],
        body: null,
        response: '# Manual Completo de Integração Frontend — IFPR Horários FET Backend ...',
        testUrl: '/api/manual'
    },

    // --- CAMPI & SEMESTRES ---
    {
        category: 'Campi & Semestres',
        method: 'GET',
        path: '/api/campi/publicos',
        auth: 'Pública',
        summary: 'Lista os campi marcados como públicos para a tela de consulta pública (sem login).',
        query: [],
        headers: [],
        body: null,
        response: [
            {
                slug: 'campus-exemplo',
                nome: 'Campus Exemplo',
                sigla: 'EXEMPLO',
                cidade: 'Cidade - PR',
                semestreAtivo: '2026.1'
            }
        ],
        testUrl: '/api/campi/publicos'
    },
    {
        category: 'Campi & Semestres',
        method: 'GET',
        path: '/api/campi/meu-campus',
        auth: 'Autenticado',
        summary: 'Retorna o campus vinculado ao usuário autenticado (criador, membro ou Assis exclusivo). Retorna 404 com code: "CAMPUS_NOT_REGISTERED" caso ainda não tenha campus.',
        query: [],
        headers: ['Authorization: Bearer <Firebase ID Token>'],
        body: null,
        response: {
            campus: {
                slug: 'assis-chateaubriand',
                nome: 'Campus Assis Chateaubriand',
                sigla: 'ASSIS',
                cidade: 'Assis Chateaubriand - PR',
                turnos: ['diurno', 'noturno'],
                semestres: ['2026.1', '2025.2'],
                semestreAtivo: '2026.1',
                publico: false,
                membros: [{ email: 'vagner.simoes@ifpr.edu.br', role: 'admin_campus', cursosGerenciados: [] }]
            }
        },
        testUrl: '/api/campi/meu-campus'
    },
    {
        category: 'Campi & Semestres',
        method: 'POST',
        path: '/api/campi',
        auth: 'Autenticado',
        summary: 'Cadastra um novo campus no modo multi-campus e vincula o usuário criador como admin_campus.',
        query: [],
        headers: ['Authorization: Bearer <Firebase ID Token>'],
        body: {
            nome: 'Campus Curitiba',
            sigla: 'CURITIBA',
            slug: 'curitiba',
            cidade: 'Curitiba - PR',
            semestreInicial: '2026.1',
            turnos: ['diurno', 'noturno'],
            horariosGrade: { diurno: ['07:30 - 08:20'], noturno: ['19:00 - 19:50'] },
            turmasIniciais: ['1-INFO', '2-INFO'],
            repositorio: 'org/horarios-docusaurus',
            versaoHorario: '2026.1-v1',
            subpastaVersao: '2026.1-v1',
            publico: true
        },
        response: {
            campus: { slug: 'curitiba', nome: 'Campus Curitiba', sigla: 'CURITIBA', semestreAtivo: '2026.1', repositorio: 'org/horarios-docusaurus', versaoHorario: '2026.1-v1', subpastaVersao: '2026.1-v1' }
        }
    },
    {
        category: 'Campi & Semestres',
        method: 'PUT',
        path: '/api/campi/meu-campus',
        auth: 'Admin Campus',
        summary: 'Atualiza configurações do campus ativo (nome, sigla, cidade, turnos, grade de horários, semestreAtivo, repositório, versão/subpasta do horário e visibilidade pública).',
        query: ['campusId (opcional se enviar header X-Campus-Id)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            nome: 'Campus Assis Chateaubriand',
            semestreAtivo: '2026.1',
            repositorio: 'ifpr-assis/horarios-site',
            versaoHorario: '2026.1-v2',
            subpastaVersao: '2026.1-v2',
            turnos: ['diurno', 'noturno'],
            publico: false
        },
        response: { campus: { slug: 'assis-chateaubriand', semestreAtivo: '2026.1', versaoHorario: '2026.1-v2', subpastaVersao: '2026.1-v2' } }
    },
    {
        category: 'Campi & Semestres',
        method: 'GET',
        path: '/api/semestres',
        auth: 'Leitura Campus',
        summary: 'Retorna array ordenado (mais recente primeiro) com os semestres disponíveis do campus.',
        query: ['campusId (obrigatório sem token; opcional com token)'],
        headers: ['X-Campus-Id: <slug>', 'Authorization (opcional para campus público)'],
        body: null,
        response: ['2027.1', '2026.2', '2026.1', '2025.2'],
        testUrl: '/api/semestres?campusId=assis-chateaubriand'
    },
    {
        category: 'Campi & Semestres',
        method: 'POST',
        path: '/api/semestres',
        auth: 'Campus (Membro)',
        summary: 'Cria um novo semestre vazio no campus ativo e registra nos logs de alteração.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { semestre: '2026.2' },
        response: { message: 'Semestre criado com sucesso.', semestre: '2026.2' }
    },
    {
        category: 'Campi & Semestres',
        method: 'POST',
        path: '/api/semestres/inicializar',
        auth: 'Campus (Membro)',
        summary: 'Copia seletivamente metadados, horários (por turno/turma) e regras (exceto docentes) de um semestre de origem para um novo semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestreOrigem: '2026.1',
            semestreDestino: '2026.2',
            turnos: ['diurno', 'noturno'],
            turmasSelecionadas: ['IIW2026A', 'IIW2026B'],
            overwriteSelections: { regras: false, horarios: false, metadados: false },
            usuario: 'coens.assis@ifpr.edu.br'
        },
        response: {
            message: "Semestre '2026.2' inicializado com sucesso!",
            stats: { regras: 12, horarios: 64, metadados: 45, pulados: [] }
        }
    },

    // --- HORÁRIOS, TURMAS & AULAS ---
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/turmas',
        auth: 'Leitura Campus',
        summary: 'Retorna lista ordenada de códigos de turmas com horários no semestre.',
        query: ['semestre (obrigatório)', 'campusId (obrigatório sem token)'],
        headers: ['X-Campus-Id: <slug>'],
        body: null,
        response: ['AGO2026A', 'EIN2025', 'IIW2026A', 'IIW2026B', 'TAI2026'],
        testUrl: '/api/turmas?campusId=assis-chateaubriand&semestre=2026.1'
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/horarios/:turma',
        auth: 'Leitura Campus',
        summary: 'Retorna todas as aulas alocadas de uma turma específica no semestre (com lookup de duração da atividade).',
        query: ['semestre (obrigatório)', 'campusId (obrigatório sem token)'],
        headers: ['X-Campus-Id: <slug>'],
        body: null,
        response: [
            {
                id: '690b4e84bfb6b532e70117a8',
                turma: 'IIW2026A',
                disciplina: 'Física I - 1070',
                professores: 'Alex Soares de Brito',
                dia: 'Sexta-Feira',
                hora: '07:30 - 08:20',
                sala: 'Sala 16-2',
                duracao: 2
            }
        ],
        testUrl: '/api/horarios/IIW2026A?campusId=assis-chateaubriand&semestre=2026.1'
    },
    {
        category: 'Horários & Aulas',
        method: 'POST',
        path: '/api/horarios',
        auth: 'Campus (Admin / Coordenador)',
        summary: 'Salva em lote as movimentações de cards na grade (drag-and-drop), validando interstício de 11h, permissão de curso do coordenador, cadastrando docentes faltantes em professores para o semestre e gerando log de alterações.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            usuario: 'vagner.simoes@ifpr.edu.br',
            grade: {
                columns: {
                    'Segunda-Feira|07:30 - 08:20': {
                        id: 'Segunda-Feira|07:30 - 08:20',
                        items: [{ content: { id: '690b4e84bfb6b532e70117a8', turma: 'IIW2026A', professores: 'Alex Soares de Brito' } }]
                    }
                }
            }
        },
        response: { message: 'Horário atualizado com sucesso!', novosProfessores: [] }
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/horarios-geral',
        auth: 'Campus (Membro)',
        summary: 'Retorna todos os horários do semestre inteiro (todas as turmas) para visão global e detecção de conflitos no frontend.',
        query: ['semestre (obrigatório)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: [{ id: '...', turma: 'IIW2026A', disciplina: '...', professores: '...', dia: 'Segunda-Feira', hora: '07:30 - 08:20', sala: 'Sala 16-2' }]
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/professores',
        auth: 'Leitura Campus',
        summary: 'Lista distinta de professores com aulas no semestre.',
        query: ['semestre (obrigatório)', 'campusId'],
        headers: ['X-Campus-Id: <slug>'],
        body: null,
        response: ['Alex Soares de Brito', 'Andrey Felipe Martins', 'Vagner Simões Santos'],
        testUrl: '/api/professores?campusId=assis-chateaubriand&semestre=2026.1'
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/horarios/professor/:nome',
        auth: 'Leitura Campus',
        summary: 'Retorna todas as aulas de um professor específico (incluindo aulas em co-docência com "+").',
        query: ['semestre (obrigatório)', 'campusId'],
        headers: ['X-Campus-Id: <slug>'],
        body: null,
        response: [{ id: '...', turma: 'IIW2026A', disciplina: 'Lógica de programação', dia: 'Terça-Feira', hora: '15:05 - 15:55', sala: 'Lab C' }]
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/aulas-nao-alocadas/:turma',
        auth: 'Leitura Campus',
        summary: 'Retorna aulas da turma que ainda estão com dia/hora como "A definir" (banco de aulas não alocadas).',
        query: ['semestre (obrigatório)', 'campusId'],
        headers: ['X-Campus-Id: <slug>'],
        body: null,
        response: [{ id: '...', turma: 'IIW2026A', disciplina: 'Projeto Integrador', dia: 'A definir', hora: 'A definir', sala: 'A definir' }]
    },
    {
        category: 'Horários & Aulas',
        method: 'POST',
        path: '/api/aula',
        auth: 'Campus (Membro)',
        summary: 'Cria uma nova aula/card individual (aceita campos em português ou padrão FET). Cadastra automaticamente na coleção professores qualquer docente (separado por "+") ausente no semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            turma: 'IIW2026A',
            disciplina: 'Algoritmos',
            professores: 'Vagner Simões Santos',
            dia: 'Segunda-Feira',
            hora: '07:30 - 08:20',
            sala: 'Lab C'
        },
        response: { message: 'Aula criada com sucesso!', id: '690b...', 'Students Sets': 'IIW2026A', Subject: 'Algoritmos', novosProfessores: [] }
    },
    {
        category: 'Horários & Aulas',
        method: 'POST',
        path: '/api/aula/lote',
        auth: 'Campus (Membro)',
        summary: 'Cria uma mesma aula simultaneamente para múltiplas turmas e cadastra automaticamente docentes faltantes na coleção professores do semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            turmas: ['IIW2026A', 'IIW2026B'],
            Subject: 'Reunião Pedagógica',
            Teachers: 'Coordenação',
            Day: 'Quarta-Feira',
            Hour: '13:10 - 14:00',
            Room: 'Auditório'
        },
        response: { message: '2 aulas criadas com sucesso.', detalhes: [], novosProfessores: [] }
    },
    {
        category: 'Horários & Aulas',
        method: 'PUT',
        path: '/api/aula/:id',
        auth: 'Campus (Membro)',
        summary: 'Edita campos de uma aula existente (disciplina, professores separados por "+", sala, dia, hora, turma), cadastra automaticamente docentes não registrados no semestre na coleção professores (preenchendo Comments com o e-mail de docentes_info se houver) e gera log comparativo.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            Subject: 'Artes 3 - 221',
            Teachers: 'Josiane Paula Maltauro+PSS Artes',
            Room: 'Sala 3-2 / Espaço de Artes',
            Day: 'Terça-Feira',
            Hour: '09:25 - 10:15'
        },
        response: { message: 'Aula atualizada com sucesso.', novosProfessores: ['PSS Artes'] }
    },
    {
        category: 'Horários & Aulas',
        method: 'DELETE',
        path: '/api/aula/:id',
        auth: 'Campus (Membro)',
        summary: 'Remove uma aula do horário do campus e registra a exclusão em logs_alteracoes.',
        query: ['semestre (opcional)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { usuario: 'vagner.simoes@ifpr.edu.br' },
        response: { message: 'Aula removida com sucesso.' }
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/logs',
        auth: 'Campus (Membro)',
        summary: 'Lista o histórico de alterações da grade do campus no semestre (ou filtrar por turma via /api/logs/:turma).',
        query: ['semestre (obrigatório)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: [{ timestamp: '2026-12-06T08:00:00Z', usuario: 'vagner.simoes@ifpr.edu.br', turma: 'IIW2026A', resumoAlteracoes: ['Disciplina movida...'] }]
    },
    {
        category: 'Horários & Aulas',
        method: 'GET',
        path: '/api/logs/:turma',
        auth: 'Campus (Membro)',
        summary: 'Lista o histórico de alterações filtrado por turma específica no semestre.',
        query: ['semestre (obrigatório)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: [{ timestamp: '2026-12-06T08:00:00Z', usuario: 'vagner.simoes@ifpr.edu.br', turma: 'IIW2026A', resumoAlteracoes: [] }]
    },

    // --- VALIDAÇÃO & REGRAS FET ---
    {
        category: 'Validação & Regras FET',
        method: 'POST',
        path: '/api/horarios/validar',
        auth: 'Campus (Membro)',
        summary: 'Valida conflitos antes de mover um card (choque de professor, choque de sala, indisponibilidade do docente e regras de turnos/interstício).',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            professor: 'Alex Soares de Brito',
            dia: 'Segunda-Feira',
            hora: '07:30 - 08:20',
            sala: 'Sala 16-2',
            nomeTurma: 'IIW2026A',
            activityIdMovida: '690b4e84bfb6b532e70117a8',
            activityIdDestino: null
        },
        response: { valido: true, message: 'Horário válido!' }
    },
    {
        category: 'Validação & Regras FET',
        method: 'POST',
        path: '/api/horarios/validar2',
        auth: 'Campus (Membro)',
        summary: 'Validação rápida de quantidade de turnos distintos ocupados por um docente em determinado dia.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            professor: 'Alex Soares de Brito',
            dia: 'Segunda-Feira',
            semestre: '2026.1'
        },
        response: { valido: true, turnosAtuais: 2 }
    },
    {
        category: 'Validação & Regras FET',
        method: 'GET',
        path: '/api/regras',
        auth: 'Campus (Membro)',
        summary: 'Lista regras FET cadastradas no campus/semestre (filtrável por targetGroup: docente, turma, disciplina, geral).',
        query: ['semestre (obrigatório)', 'targetGroup (opcional)', 'type (opcional)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: [{ _id: '...', type: 'ConstraintTeacherNotAvailableTimes', targetGroup: 'docente', weight: '100', active: true, details: {} }]
    },
    {
        category: 'Validação & Regras FET',
        method: 'POST',
        path: '/api/regras',
        auth: 'Campus (Membro)',
        summary: 'Cria uma nova regra de tempo ou espaço FET para o semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            semestre: '2026.1',
            type: 'ConstraintTeacherNotAvailableTimes',
            targetGroup: 'docente',
            weight: '100',
            active: true,
            details: { Teacher: 'Vagner Simões Santos', Not_Available_Time: [] }
        },
        response: { message: 'Regra criada com sucesso', insertedId: '...' }
    },
    {
        category: 'Validação & Regras FET',
        method: 'PUT',
        path: '/api/regras/:id',
        auth: 'Campus (Membro)',
        summary: 'Atualiza detalhes, peso ou status (active) de uma regra FET existente.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { active: false, weight: '95' },
        response: { message: 'Regra atualizada com sucesso.' }
    },
    {
        category: 'Validação & Regras FET',
        method: 'DELETE',
        path: '/api/regras/:id',
        auth: 'Campus (Membro)',
        summary: 'Exclui uma regra FET do campus.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: { message: 'Regra deletada com sucesso.' }
    },
    {
        category: 'Validação & Regras FET',
        method: 'PATCH',
        path: '/api/regras/lote',
        auth: 'Campus (Membro)',
        summary: 'Atualiza múltiplas regras do mesmo tipo de uma vez (action: "updateStatus" ou "updateDetails").',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { type: 'ConstraintTeacherMaxDaysPerWeek', semestre: '2026.1', action: 'updateStatus', payload: { active: true } },
        response: { message: 'Ação em lote concluída com sucesso.', documentosEncontrados: 10, documentosModificados: 10 }
    },

    // --- EXPORTAÇÃO MDX & FET ---
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/docentes/importar-csv',
        auth: 'Admin Campus',
        summary: 'Importa e persiste no MongoDB (coleção docentes_info) a relação completa de docentes via arquivo CSV (delimitado por ; ou ,) usando parser seguro com SIAPE, E-mail, Área, Cargo/Função e limites de ensino.',
        query: [],
        headers: ['Authorization: Bearer <Firebase ID Token>', 'X-Campus-Id: <slug>', 'Content-Type: multipart/form-data ou application/json'],
        body: 'FormData { csvFile: <arquivo.csv> } OU JSON { csv: "Nome;SIAPE;..." }',
        response: {
            success: true,
            message: '58 docentes importados/atualizados com sucesso no banco de dados.',
            total: 58,
            campusId: 'assis-chateaubriand'
        },
        testUrl: '/api/docentes/info'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET',
        path: '/api/docentes/info',
        auth: 'Pública (básico) / Campus (completo)',
        summary: 'Retorna a lista de docentes do campus. Sem token retorna apenas dados públicos (nome, área, função, e-mail); autenticado retorna também SIAPE, regime, situação e limites de ensino.',
        query: ['q=Alex (opcional)', 'area=Informática (opcional)'],
        headers: ['Authorization: Bearer <token> (opcional)', 'X-Campus-Id: <slug>'],
        body: null,
        response: {
            campusId: 'assis-chateaubriand',
            total: 58,
            docentes: [
                {
                    nome: 'Alex Miyamoto Mussi',
                    siape: '1897650',
                    email: 'alex.mussi@ifpr.edu.br',
                    area: 'Elétrica',
                    macroarea: 'Engenharia',
                    regime: 'DE',
                    situacao: 'Ativo',
                    funcao: 'Coordenador de Curso',
                    limiteMinimo: 5,
                    limiteMaximo: 10,
                    metaCH: 8,
                    campus: 'Assis',
                    campusId: 'assis-chateaubriand'
                }
            ]
        },
        testUrl: '/api/docentes/info'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET',
        path: '/api/docentes/mdx/:nome',
        auth: 'Pública (básico) / Campus (completo)',
        summary: 'Gera e retorna a estrutura MDX Docusaurus individual de um docente com cards de Atendimento ao Aluno, Informações (Cargo, Área, Macroárea, E-mail) e Grid de aulas.',
        query: ['semestre=2026.1 (obrigatório)', 'format=raw (opcional para baixar texto puro)'],
        headers: ['Authorization: Bearer <token> (opcional)', 'X-Campus-Id: <slug>'],
        body: null,
        response: {
            teacherName: 'Alex Miyamoto Mussi',
            fileName: 'alex_miyamoto_mussi.mdx',
            aulasEncontradas: 8,
            docenteInfo: { funcao: 'Coordenador de Curso', area: 'Elétrica', macroarea: 'Engenharia', email: 'alex.mussi@ifpr.edu.br' },
            mdx: '---\nsidebar_label: \'Alex Miyamoto Mussi\'\n---\n...'
        },
        testUrl: '/api/docentes/mdx/Alex%20Miyamoto%20Mussi?semestre=2026.1'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET / POST',
        path: '/api/gerar-mdx-memoria/:semestre',
        auth: 'Campus (Membro)',
        summary: 'Gera em memória e retorna um arquivo .zip com as pastas professor/, sala/ e turma/ contendo os arquivos .mdx formatados para Docusaurus, isolados por campus e com suporte opcional a subpasta de versão (?versao=v1).',
        query: ['versao=v1 (opcional; usa subpastaVersao do campus se omitido)'],
        headers: ['Authorization: Bearer <Firebase ID Token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: 'Binary stream (application/zip) -> horarios_mdx_<campusId>_<semestre>_YYYY-MM-DD.zip'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/upload/fet',
        auth: 'Campus (Membro)',
        summary: 'Faz upload (multipart/form-data campo "fetFile") de um arquivo XML .fet para popular as coleções de staging do semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>', 'Content-Type: multipart/form-data'],
        body: 'FormData { fetFile: <arquivo.fet> }',
        response: { message: 'Arquivo FET Staging importado com sucesso!' }
    },
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/fet/aprimorar',
        auth: 'Campus (Membro)',
        summary: 'Recebe um arquivo .fet base (campo "fetFile") + semestre, injeta as regras do campus e salva o XML aprimorado com changelog.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>', 'Content-Type: multipart/form-data'],
        body: 'FormData { fetFile: <arquivo.fet>, semestre: "2026.1" }',
        response: { message: 'Arquivo processado com sucesso. Valide as alterações abaixo.', changelog: [] }
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET',
        path: '/api/fet/download-aprimorado/:semestre',
        auth: 'Campus (Membro)',
        summary: 'Faz download do último arquivo XML .fet aprimorado gerado para o campus/semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: 'XML file (application/xml) -> fet_aprimorado_<campusId>_<semestre>.fet'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET',
        path: '/api/exportar/fet-aprimorado/:semestre',
        auth: 'Campus (Membro)',
        summary: 'Constrói e retorna diretamente o XML .fet completo a partir dos dados de staging e regras do MongoDB.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: 'XML file (application/xml)'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/exportar/fet-aprimorado',
        auth: 'Campus (Membro)',
        summary: 'Recebe um arquivo .fet base (campo "fetFile") + semestre via multipart, injeta as regras ativas do campus e retorna o XML aprimorado imediatamente.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>', 'Content-Type: multipart/form-data'],
        body: 'FormData { fetFile: <arquivo.fet>, semestre: "2026.1" }',
        response: 'XML file (application/xml) -> fet_aprimorado_<campusId>_<semestre>.fet'
    },
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/gerar-mdx',
        auth: 'Admin Campus',
        summary: 'Endpoint legado para scripts em disco. Retorna 501 quando a pasta scripts/ não está presente; prefira /api/gerar-mdx-memoria/:semestre.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: { error: 'Scripts legados em disco não estão disponíveis neste ambiente. Utilize POST /api/gerar-mdx-memoria/:semestre.' }
    },
    {
        category: 'Exportação MDX & FET',
        method: 'POST',
        path: '/api/staging/aprimorar-regras',
        auth: 'Campus (Membro)',
        summary: 'Aplica as regras customizadas do builder sobre o staging atual do semestre e grava o changelog.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { semestre: '2026.1', usuario: 'vagner.simoes@ifpr.edu.br' },
        response: { message: 'Dados de staging aprimorados com sucesso e salvos.', changelog: [] }
    },
    {
        category: 'Exportação MDX & FET',
        method: 'GET',
        path: '/api/estatisticas/:semestre',
        auth: 'Campus (Membro)',
        summary: 'Retorna contagem de documentos por coleção (horarios, regras, professores, turmas, disciplinas, salas, logs, atividades_fet).',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: { horarios: 540, regras: 84, professores: 52, turmas: 35, disciplinas: 120, salas: 28, logs_alteracoes: 14, atividades_fet: 240 }
    },

    // --- USUÁRIOS & MONITORAMENTO DE ACESSOS ---
    {
        category: 'Usuários & Acessos',
        method: 'GET',
        path: '/api/usuarios',
        auth: 'Admin Campus',
        summary: 'Lista os usuários cadastrados no campus (sem campo password).',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: [{ _id: '...', username: 'Coordenador ADS', email: 'coord.ads@ifpr.edu.br', role: 'coordenador', cursosGerenciados: ['TGC', 'ADS'] }]
    },
    {
        category: 'Usuários & Acessos',
        method: 'POST',
        path: '/api/usuarios',
        auth: 'Admin Campus',
        summary: 'Cadastra novo usuário e, se informado e-mail @ifpr.edu.br, vincula automaticamente aos membros do campus.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: {
            username: 'COENS Assis',
            email: 'coens.assis@ifpr.edu.br',
            role: 'coordenador',
            cursosGerenciados: ['IIW', 'EIN']
        },
        response: { message: 'Usuário criado com sucesso', insertedId: '...' }
    },
    {
        category: 'Usuários & Acessos',
        method: 'PUT',
        path: '/api/usuarios/:id',
        auth: 'Admin Campus',
        summary: 'Atualiza perfil, cursos gerenciados ou senha de um usuário do campus.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: { username: 'COENS Assis', role: 'coordenador', cursosGerenciados: ['IIW', 'EIN', 'AGO'] },
        response: { message: 'Usuário atualizado com sucesso.' }
    },
    {
        category: 'Usuários & Acessos',
        method: 'DELETE',
        path: '/api/usuarios/:id',
        auth: 'Admin Campus',
        summary: 'Remove um usuário do campus.',
        query: [],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: { message: 'Usuário deletado com sucesso.' }
    },
    {
        category: 'Usuários & Acessos',
        method: 'POST',
        path: '/api/acessos',
        auth: 'Autenticado (ou Bloqueado)',
        summary: 'Registra logins, retomadas de sessão, heartbeats, logouts e tentativas bloqueadas no MongoDB (acessos_usuarios e acessos_historico), detectando navegador, SO e IP.',
        query: [],
        headers: ['Authorization: Bearer <Firebase ID Token> (obrigatório para logins autorizados)', 'X-Campus-Id: <slug>'],
        body: {
            tipo: 'login',
            campusId: 'assis-chateaubriand',
            nome: 'VAGNER SIMOES SANTOS',
            fotoUrl: 'https://lh3.googleusercontent.com/...',
            dispositivo: 'Firefox · Windows',
            bloqueado: false,
            motivo: null
        },
        response: {
            message: 'Acesso registrado com sucesso.',
            acesso: { campusId: 'assis-chateaubriand', email: 'vagner.simoes@ifpr.edu.br', tipo: 'login', dispositivo: 'Firefox · Windows', situacao: 'Conectado agora' },
            usuario: { email: 'vagner.simoes@ifpr.edu.br', totalAcessos: 2, primeiroAcesso: '2026-12-06T05:56:14Z', ultimoAcesso: '2026-12-06T08:56:14Z' }
        }
    },
    {
        category: 'Usuários & Acessos',
        method: 'GET',
        path: '/api/acessos',
        auth: 'Admin Campus',
        summary: 'Retorna o painel consolidado de acessos: cards de resumo, lista de usuários (incluindo contas aguardando 1º login) e histórico cronológico.',
        query: ['busca (opcional)', 'limit (padrão 200, máx 1000)'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: {
            campusId: 'assis-chateaubriand',
            campusNome: 'Campus Assis Chateaubriand',
            resumo: { usuariosQueLogaram: 1, contasAutorizadas: 2, totalAcessos: 2, tentativasBloqueadas: 0, ultimoAcesso: { timestamp: '2026-12-06T08:56:14Z', email: 'vagner.simoes@ifpr.edu.br' } },
            usuarios: [{ email: 'vagner.simoes@ifpr.edu.br', perfil: 'Administrador', situacao: 'Conectado agora', totalAcessos: 2, dispositivo: 'Firefox · Windows' }],
            historico: [{ id: '...', email: 'vagner.simoes@ifpr.edu.br', tipo: 'login', bloqueado: false, timestamp: '2026-12-06T08:56:14Z' }]
        }
    },
    {
        category: 'Usuários & Acessos',
        method: 'DELETE',
        path: '/api/acessos',
        auth: 'Admin Campus',
        summary: 'Limpa o histórico de acessos do campus (opcional ?incluirUsuarios=true para resetar contadores de usuários).',
        query: ['incluirUsuarios (opcional: "true")'],
        headers: ['Authorization: Bearer <token>', 'X-Campus-Id: <slug>'],
        body: null,
        response: { message: 'Registros de acesso removidos com sucesso.', historicoRemovido: 12, usuariosRemovidos: 0 }
    }
];

function renderDocsHtml(port) {
    const catalogJson = JSON.stringify(API_CATALOG).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IFPR Horários FET Backend — Documentação da API</title>
    <meta name="description" content="Documentação interativa e referência completa da API Node.js/Express para gerenciamento de grades horárias e geração FET do IFPR.">
    <meta property="og:title" content="IFPR Horários FET Backend — Documentação da API">
    <meta property="og:description" content="Referência completa de endpoints, autenticação Firebase, RBAC multi-campus e sandbox de testes.">
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
        code, pre { font-family: 'JetBrains Mono', monospace; }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <!-- Header -->
        <header class="border-b border-slate-800 pb-6 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
                <div class="flex items-center gap-3">
                    <div class="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span class="text-xs uppercase tracking-wider text-emerald-400 font-semibold">API Online • Porta ${port}</span>
                    <span class="text-xs text-slate-500">•</span>
                    <a href="/api/docs" target="_blank" class="text-xs text-indigo-400 hover:text-indigo-300 font-mono underline">JSON Spec (/api/docs)</a>
                    <span class="text-xs text-slate-500">•</span>
                    <a href="/api/manual?download=1" class="text-xs text-emerald-400 hover:text-emerald-300 font-mono underline">Baixar Manual (.md)</a>
                </div>
                <h1 class="text-2xl md:text-3xl font-bold text-white mt-1.5">IFPR Horários FET Backend</h1>
                <p class="text-slate-400 text-sm mt-1">Documentação Oficial para Integração Frontend • Arquitetura Multi-Campus, RBAC e Motor FET v7.2.6</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <span class="px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300 font-medium">Node.js 22</span>
                <span class="px-3 py-1 bg-emerald-950/70 border border-emerald-800/80 rounded-lg text-xs text-emerald-300 font-medium">Express 5.1</span>
                <span class="px-3 py-1 bg-indigo-950/70 border border-indigo-800/80 rounded-lg text-xs text-indigo-300 font-medium">Firebase Auth + RBAC</span>
                <span class="px-3 py-1 bg-amber-950/70 border border-amber-800/80 rounded-lg text-xs text-amber-300 font-medium">MongoDB Atlas</span>
            </div>
        </header>

        <!-- Status Summary -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Base URL Atual</div>
                <div id="baseUrlLabel" class="text-sm font-mono font-semibold text-white mt-1 truncate">http://localhost:${port}</div>
                <div class="text-xs text-emerald-400 mt-1.5">CORS habilitado para Vercel & Localhost</div>
            </div>
            <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Autenticação</div>
                <div class="text-sm font-semibold text-white mt-1">Firebase Google (@ifpr.edu.br)</div>
                <div class="text-xs text-indigo-400 mt-1.5 font-mono">Authorization: Bearer &lt;idToken&gt;</div>
            </div>
            <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Isolamento Multi-Campus</div>
                <div class="text-sm font-semibold text-white mt-1">Obrigatório por Requisição</div>
                <div class="text-xs text-sky-400 mt-1.5 font-mono">Header: X-Campus-Id: &lt;slug&gt;</div>
            </div>
            <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Rate Limit & Payload</div>
                <div class="text-sm font-semibold text-white mt-1">500 req / 15 min por IP</div>
                <div class="text-xs text-amber-400 mt-1.5 font-mono">JSON 50MB • Upload 15MB (.fet/.csv)</div>
            </div>
        </div>

        <!-- Primary Navigation Tabs -->
        <div class="flex flex-wrap gap-2 border-b border-slate-800 mb-6 pb-3">
            <button id="tabBtn-docs" onclick="switchMainTab('docs')" class="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white transition">
                Referência de Endpoints (${API_CATALOG.length})
            </button>
            <button id="tabBtn-guide" onclick="switchMainTab('guide')" class="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800 transition">
                Guia de Integração Frontend
            </button>
            <button id="tabBtn-manual" onclick="switchMainTab('manual')" class="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800 transition">
                Manual Completo (.md)
            </button>
            <button id="tabBtn-sandbox" onclick="switchMainTab('sandbox')" class="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800 transition">
                Sandbox / Testador Ao Vivo
            </button>
        </div>

        <!-- TAB 1: FULL ENDPOINT REFERENCE -->
        <section id="tab-docs" class="space-y-6">
            <!-- Filters -->
            <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div id="categoryFilters" class="flex flex-wrap gap-2"></div>
                <div class="relative w-full md:w-72">
                    <input id="searchInput" type="text" oninput="renderEndpoints()" placeholder="Buscar rota, parâmetro ou descrição..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
                </div>
            </div>

            <div id="endpointsContainer" class="space-y-3"></div>
        </section>

        <!-- TAB 2: FRONTEND INTEGRATION GUIDE -->
        <section id="tab-guide" class="hidden space-y-6">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Auth & Headers -->
                <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
                    <h2 class="text-lg font-bold text-white">1. Autenticação e Cabeçalhos Obrigatórios</h2>
                    <p class="text-sm text-slate-300 leading-relaxed">
                        O frontend deve autenticar o usuário com <strong>Firebase Auth (Google)</strong> restrito a contas institucionais <code class="text-emerald-400">@ifpr.edu.br</code> verificadas e enviar o <strong>ID Token</strong> em todas as rotas protegidas.
                    </p>
                    <div class="bg-slate-950 border border-slate-800 rounded-lg p-4 text-xs space-y-2">
                        <div><span class="text-indigo-400 font-mono">Authorization:</span> <span class="text-slate-300 font-mono">Bearer &lt;await user.getIdToken()&gt;</span></div>
                        <div><span class="text-indigo-400 font-mono">X-Campus-Id:</span> <span class="text-slate-300 font-mono">assis-chateaubriand</span> <span class="text-slate-500">(slug do campus selecionado)</span></div>
                        <div><span class="text-indigo-400 font-mono">Content-Type:</span> <span class="text-slate-300 font-mono">application/json</span> <span class="text-slate-500">(exceto uploads FormData)</span></div>
                    </div>
                    <h3 class="text-sm font-bold text-white pt-2">2. Fluxo Inicial de Login no Frontend</h3>
                    <ol class="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                        <li>Realizar login com Firebase Google e verificar se o e-mail termina com <code class="text-emerald-400">@ifpr.edu.br</code>.</li>
                        <li>Chamar <code class="text-sky-400">GET /api/campi/meu-campus</code> com o Bearer Token:
                            <ul class="list-disc list-inside pl-4 mt-1 text-slate-400 space-y-1">
                                <li><strong>200 OK:</strong> Salvar <code>campus.slug</code>, <code>campus.semestreAtivo</code> e <code>campus.membros</code> no estado global.</li>
                                <li><strong>404 (CAMPUS_NOT_REGISTERED):</strong> Redirecionar para tela de cadastro de novo campus (<code class="text-sky-400">POST /api/campi</code>) ou aguardar vínculo pelo administrador.</li>
                            </ul>
                        </li>
                        <li>Registrar o evento de login/sessão (ou tentativa bloqueada) chamando <code class="text-sky-400">POST /api/acessos</code> para consolidação no MongoDB.</li>
                    </ol>
                </div>

                <!-- RBAC & Error Codes -->
                <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
                    <h2 class="text-lg font-bold text-white">3. Perfis de Acesso (RBAC) & Códigos HTTP</h2>
                    <div class="space-y-2 text-xs">
                        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800">
                            <span class="font-bold text-emerald-400">admin_campus (Administrador)</span>
                            <p class="text-slate-400 mt-1">Acesso irrestrito ao campus: configura campus, gerencia usuários (<code>/api/usuarios</code>), visualiza/limpa acessos (<code>/api/acessos</code>), inicializa semestres e edita qualquer turma.</p>
                        </div>
                        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800">
                            <span class="font-bold text-sky-400">coordenador (Coordenador de Curso)</span>
                            <p class="text-slate-400 mt-1">Pode editar grades e regras. Se <code>cursosGerenciados</code> não estiver vazio (ex: <code>["IIW", "TAI"]</code>), só pode salvar alterações nas turmas iniciadas por esses prefixos.</p>
                        </div>
                        <div class="p-3 rounded-lg bg-slate-950 border border-slate-800">
                            <span class="font-bold text-amber-400">Consulta Pública (Sem Token)</span>
                            <p class="text-slate-400 mt-1">Rotas de leitura (<code>/api/campi/publicos</code>, <code>/api/semestres</code>, <code>/api/turmas</code>, <code>/api/horarios/:turma</code>, <code>/api/professores</code>) funcionam sem login para campi com <code>publico: true</code>.</p>
                        </div>
                    </div>

                    <h3 class="text-sm font-bold text-white pt-1">Tratamento de Erros no Frontend</h3>
                    <div class="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div class="p-2 rounded bg-slate-950 border border-slate-800"><span class="text-rose-400">401</span> Token ausente/expirado → renovar token / logout</div>
                        <div class="p-2 rounded bg-slate-950 border border-slate-800"><span class="text-rose-400">403</span> Sem permissão RBAC / campus privado</div>
                        <div class="p-2 rounded bg-slate-950 border border-slate-800"><span class="text-amber-400">404</span> Recurso ou campus não vinculado</div>
                        <div class="p-2 rounded bg-slate-950 border border-slate-800"><span class="text-amber-400">429</span> Rate limit excedido (aguardar retry)</div>
                    </div>
                </div>
            </div>

            <!-- Copyable Helper Snippet -->
            <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
                <div class="flex items-center justify-between mb-3">
                    <h2 class="text-lg font-bold text-white">4. Helper Pronto para Copiar (Frontend TypeScript / React)</h2>
                    <button onclick="copySnippet()" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition">Copiar Código</button>
                </div>
                <pre id="frontendSnippet" class="bg-slate-950 border border-slate-800 rounded-lg p-4 text-xs text-emerald-300 overflow-x-auto leading-relaxed">import { getAuth } from 'firebase/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || window.location.origin;

export async function apiFetch&lt;T = any&gt;(
  endpoint: string,
  options: RequestInit &amp; { campusId?: string; forcePublic?: boolean } = {}
): Promise&lt;T&gt; {
  const { campusId, forcePublic, headers = {}, ...rest } = options;
  const finalHeaders: Record&lt;string, string&gt; = {
    ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(headers as Record&lt;string, string&gt;),
  };

  if (campusId) {
    finalHeaders['X-Campus-Id'] = campusId;
  }

  const user = getAuth().currentUser;
  if (user &amp;&amp; !forcePublic) {
    const token = await user.getIdToken();
    finalHeaders['Authorization'] = \`Bearer \${token}\`;
  }

  const response = await fetch(\`\${API_BASE_URL}\${endpoint}\`, {
    ...rest,
    headers: finalHeaders,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || errBody.message || \`Erro HTTP \${response.status}\`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return (await response.text()) as unknown as T;
}</pre>
            </div>
        </section>

        <!-- TAB 2.5: COMPLETE MARKDOWN MANUAL -->
        <section id="tab-manual" class="hidden space-y-4">
            <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h2 class="text-lg font-bold text-white">Manual Completo de Integração Frontend</h2>
                    <p class="text-xs text-slate-400 mt-0.5">Todas as rotas, headers, RBAC, exemplos TypeScript, CSV de docentes, exportação MDX e checklist Render/Vercel.</p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button id="copyManualBtn" onclick="copyManual()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition">Copiar Markdown</button>
                    <a href="/api/manual?download=1" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition">Baixar MANUAL_FRONTEND_API.md</a>
                    <a href="/api/manual" target="_blank" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition">Abrir Texto Puro</a>
                </div>
            </div>
            <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-6 overflow-x-auto">
                <pre id="manualRawContent" class="text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">Carregando manual completo...</pre>
            </div>
        </section>

        <!-- TAB 3: LIVE SANDBOX -->
        <section id="tab-sandbox" class="hidden space-y-6">
            <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1">X-Campus-Id (para rotas com leitura/escrita por campus)</label>
                    <input id="sandboxCampus" type="text" value="assis-chateaubriand" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                    <label class="block text-xs font-medium text-slate-400 mb-1">Authorization Bearer Token (opcional para testar rotas autenticadas)</label>
                    <input id="sandboxToken" type="password" placeholder="Cole seu Firebase ID Token aqui..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500" />
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div class="lg:col-span-2 space-y-2">
                    <h2 class="text-sm font-bold text-white uppercase tracking-wider mb-3">Atalhos Rápidos</h2>
                    <button onclick="runSandbox('GET', '/api/health')" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/health</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                    <button onclick="runSandbox('GET', '/api/campi/publicos')" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/campi/publicos</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                    <button onclick="runSandbox('GET', '/api/semestres?campusId=' + encodeURIComponent(getSandboxCampus()))" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/semestres</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                    <button onclick="runSandbox('GET', '/api/turmas?campusId=' + encodeURIComponent(getSandboxCampus()) + '&semestre=2026.1')" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/turmas (2026.1)</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                    <button onclick="runSandbox('GET', '/api/horarios/IIW2026A?campusId=' + encodeURIComponent(getSandboxCampus()) + '&semestre=2026.1')" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/horarios/IIW2026A</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                    <button onclick="runSandbox('GET', '/api/acessos')" class="w-full text-left p-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 transition flex items-center justify-between">
                        <div><span class="px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 mr-2">GET</span><span class="text-xs font-mono">/api/acessos (requer token Admin)</span></div>
                        <span class="text-xs text-indigo-400">Executar →</span>
                    </button>
                </div>

                <div class="lg:col-span-3 space-y-3">
                    <div class="flex gap-2">
                        <select id="sandboxMethod" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-bold text-slate-100">
                            <option value="GET">GET</option>
                            <option value="POST">POST</option>
                            <option value="PUT">PUT</option>
                            <option value="PATCH">PATCH</option>
                            <option value="DELETE">DELETE</option>
                        </select>
                        <input id="sandboxPath" type="text" value="/api/health" class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100" />
                        <button onclick="executeCustomSandbox()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white">Enviar</button>
                    </div>
                    <textarea id="sandboxBody" rows="4" placeholder='Body JSON opcional (ex: {"semestre":"2026.1"})' class="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 placeholder-slate-600"></textarea>

                    <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[380px]">
                        <div class="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <span id="responseStatus" class="px-2 py-0.5 text-xs font-bold rounded bg-slate-800 text-slate-400 font-mono">PRONTO</span>
                                <span id="responseUrl" class="text-xs text-slate-400 font-mono">/api/health</span>
                            </div>
                            <button onclick="clearResponse()" class="text-xs text-slate-500 hover:text-slate-300">Limpar</button>
                        </div>
                        <pre id="responseJson" class="p-4 text-xs text-emerald-300 font-mono overflow-auto flex-1">Selecione ou envie uma requisição para inspecionar a resposta.</pre>
                    </div>
                </div>
            </div>
        </section>

        <footer class="mt-12 pt-6 border-t border-slate-800 text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>Instituto Federal do Paraná (IFPR) • Campus Assis Chateaubriand</div>
            <div>Documentação integrada da API • ${API_CATALOG.length} endpoints documentados</div>
        </footer>
    </div>

    <script>
        const API_CATALOG = ${catalogJson};
        let activeCategory = 'Todos';

        const methodStyles = {
            GET: 'bg-emerald-950 text-emerald-400 border-emerald-800/60',
            POST: 'bg-sky-950 text-sky-400 border-sky-800/60',
            PUT: 'bg-amber-950 text-amber-400 border-amber-800/60',
            PATCH: 'bg-purple-950 text-purple-400 border-purple-800/60',
            DELETE: 'bg-rose-950 text-rose-400 border-rose-800/60'
        };

        const authStyles = {
            'Pública': 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50',
            'Pública (básico) / Campus (completo)': 'bg-sky-950/60 text-sky-300 border-sky-800/50',
            'Leitura Campus': 'bg-teal-950/60 text-teal-300 border-teal-800/50',
            'Autenticado': 'bg-indigo-950/60 text-indigo-300 border-indigo-800/50',
            'Autenticado (ou Bloqueado)': 'bg-indigo-950/60 text-indigo-300 border-indigo-800/50',
            'Campus (Membro)': 'bg-indigo-950/60 text-indigo-300 border-indigo-800/50',
            'Campus (Admin / Coordenador)': 'bg-amber-950/60 text-amber-300 border-amber-800/50',
            'Admin Campus': 'bg-rose-950/60 text-rose-300 border-rose-800/50'
        };

        let manualLoaded = false;

        async function loadManual() {
            if (manualLoaded) return;
            const el = document.getElementById('manualRawContent');
            try {
                const res = await fetch('/api/manual');
                if (!res.ok) throw new Error('HTTP ' + res.status);
                el.textContent = await res.text();
                manualLoaded = true;
            } catch (err) {
                el.textContent = 'Não foi possível carregar o manual: ' + err.message;
            }
        }

        function copyManual() {
            const text = document.getElementById('manualRawContent').textContent || '';
            navigator.clipboard.writeText(text).then(() => {
                const btn = document.getElementById('copyManualBtn');
                const orig = btn.textContent;
                btn.textContent = 'Copiado!';
                setTimeout(() => { btn.textContent = orig; }, 1800);
            });
        }

        function switchMainTab(tab) {
            ['docs', 'guide', 'manual', 'sandbox'].forEach(t => {
                document.getElementById('tab-' + t).classList.toggle('hidden', t !== tab);
                const btn = document.getElementById('tabBtn-' + t);
                if (t === tab) {
                    btn.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white transition';
                } else {
                    btn.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800 transition';
                }
            });
            if (tab === 'manual') {
                loadManual();
            }
        }

        function renderCategories() {
            const categories = ['Todos', ...new Set(API_CATALOG.map(e => e.category))];
            const container = document.getElementById('categoryFilters');
            container.innerHTML = categories.map(cat => {
                const isActive = cat === activeCategory;
                return '<button onclick="setCategory(\\'' + cat + '\\')" class="px-3 py-1.5 rounded-lg text-xs font-medium transition ' +
                    (isActive ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800') +
                    '">' + cat + '</button>';
            }).join('');
        }

        function setCategory(cat) {
            activeCategory = cat;
            renderCategories();
            renderEndpoints();
        }

        function escapeHtml(str) {
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }

        function renderEndpoints() {
            const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
            const list = API_CATALOG.filter(item => {
                const matchCat = activeCategory === 'Todos' || item.category === activeCategory;
                const matchQuery = !q ||
                    item.path.toLowerCase().includes(q) ||
                    item.summary.toLowerCase().includes(q) ||
                    item.method.toLowerCase().includes(q) ||
                    item.category.toLowerCase().includes(q);
                return matchCat && matchQuery;
            });

            const container = document.getElementById('endpointsContainer');
            if (!list.length) {
                container.innerHTML = '<div class="p-8 text-center text-sm text-slate-500 bg-slate-900/50 border border-slate-800 rounded-xl">Nenhum endpoint encontrado para o filtro atual.</div>';
                return;
            }

            container.innerHTML = list.map((ep, idx) => {
                const mClass = methodStyles[ep.method] || 'bg-slate-800 text-slate-300 border-slate-700';
                const aClass = authStyles[ep.auth] || 'bg-slate-800 text-slate-300 border-slate-700';
                const bodyText = ep.body === null ? null : (typeof ep.body === 'string' ? ep.body : JSON.stringify(ep.body, null, 2));
                const respText = typeof ep.response === 'string' ? ep.response : JSON.stringify(ep.response, null, 2);

                return \`
                <details class="group bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden" \${idx === 0 ? 'open' : ''}>
                    <summary class="px-4 py-3.5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-2 hover:bg-slate-900 transition list-none">
                        <div class="flex flex-wrap items-center gap-2.5">
                            <span class="px-2.5 py-0.5 text-xs font-bold rounded border font-mono \${mClass}">\${ep.method}</span>
                            <code class="text-sm font-semibold text-white">\${escapeHtml(ep.path)}</code>
                            <span class="text-xs text-slate-400">\${escapeHtml(ep.summary)}</span>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <span class="px-2 py-0.5 text-[11px] font-medium rounded border \${aClass}">\${escapeHtml(ep.auth)}</span>
                            <span class="text-xs text-slate-500 group-open:rotate-180 transition-transform">▼</span>
                        </div>
                    </summary>
                    <div class="px-4 pb-4 pt-3 border-t border-slate-800/80 bg-slate-950/60 space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div>
                                <div class="text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Cabeçalhos &amp; Query Params</div>
                                \${ep.headers.length ? '<div class="mb-2"><span class="text-slate-500">Headers:</span> ' + ep.headers.map(h => '<code class="bg-slate-900 px-1.5 py-0.5 rounded text-indigo-300 mr-1">' + escapeHtml(h) + '</code>').join('') + '</div>' : '<div class="text-slate-500 mb-1">Sem headers obrigatórios</div>'}
                                \${ep.query.length ? '<div><span class="text-slate-500">Query:</span> ' + ep.query.map(q => '<code class="bg-slate-900 px-1.5 py-0.5 rounded text-sky-300 mr-1">' + escapeHtml(q) + '</code>').join('') + '</div>' : ''}
                            </div>
                            <div class="flex items-start md:justify-end">
                                <button onclick="loadInSandbox(\${API_CATALOG.indexOf(ep)})" class="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 text-xs font-semibold transition">
                                    Abrir no Sandbox →
                                </button>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 \${bodyText ? 'lg:grid-cols-2' : ''} gap-4">
                            \${bodyText ? \`
                            <div>
                                <div class="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Request Body (Payload)</div>
                                <pre class="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-sky-300 overflow-x-auto max-h-64">\${escapeHtml(bodyText)}</pre>
                            </div>\` : ''}
                            <div>
                                <div class="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Exemplo de Resposta (200 / 201)</div>
                                <pre class="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-emerald-300 overflow-x-auto max-h-64">\${escapeHtml(respText)}</pre>
                            </div>
                        </div>
                    </div>
                </details>\`;
            }).join('');
        }

        function getSandboxCampus() {
            return (document.getElementById('sandboxCampus').value || '').trim();
        }

        function loadInSandbox(index) {
            const ep = API_CATALOG[index];
            switchMainTab('sandbox');
            document.getElementById('sandboxMethod').value = ep.method;
            document.getElementById('sandboxPath').value = ep.testUrl || ep.path;
            document.getElementById('sandboxBody').value = (ep.body && typeof ep.body === 'object') ? JSON.stringify(ep.body, null, 2) : '';
            if (ep.method === 'GET' && ep.testUrl) {
                runSandbox('GET', ep.testUrl);
            }
        }

        async function runSandbox(method, url, bodyStr = null) {
            const statusEl = document.getElementById('responseStatus');
            const urlEl = document.getElementById('responseUrl');
            const jsonEl = document.getElementById('responseJson');

            urlEl.textContent = method + ' ' + url;
            statusEl.textContent = 'CARREGANDO...';
            statusEl.className = 'px-2 py-0.5 text-xs font-bold rounded bg-amber-950 text-amber-300 font-mono';
            jsonEl.textContent = 'Aguardando resposta...';

            const headers = {};
            const campus = getSandboxCampus();
            const token = (document.getElementById('sandboxToken').value || '').trim();
            if (campus) headers['X-Campus-Id'] = campus;
            if (token) headers['Authorization'] = 'Bearer ' + token;

            const fetchOpts = { method, headers };
            if (bodyStr && !['GET', 'HEAD'].includes(method)) {
                headers['Content-Type'] = 'application/json';
                fetchOpts.body = bodyStr;
            }

            try {
                const res = await fetch(url, fetchOpts);
                const contentType = res.headers.get('content-type') || '';
                let content;
                if (contentType.includes('application/json')) {
                    const data = await res.json();
                    content = JSON.stringify(data, null, 2);
                } else {
                    content = await res.text();
                }
                statusEl.textContent = 'STATUS ' + res.status;
                statusEl.className = res.ok
                    ? 'px-2 py-0.5 text-xs font-bold rounded bg-emerald-950 text-emerald-400 font-mono'
                    : 'px-2 py-0.5 text-xs font-bold rounded bg-rose-950 text-rose-400 font-mono';
                jsonEl.textContent = content;
            } catch (err) {
                statusEl.textContent = 'ERRO';
                statusEl.className = 'px-2 py-0.5 text-xs font-bold rounded bg-rose-950 text-rose-400 font-mono';
                jsonEl.textContent = 'Erro ao conectar: ' + err.message;
            }
        }

        function executeCustomSandbox() {
            const method = document.getElementById('sandboxMethod').value;
            const path = document.getElementById('sandboxPath').value.trim();
            const body = document.getElementById('sandboxBody').value.trim();
            runSandbox(method, path, body || null);
        }

        function clearResponse() {
            document.getElementById('responseStatus').textContent = 'PRONTO';
            document.getElementById('responseStatus').className = 'px-2 py-0.5 text-xs font-bold rounded bg-slate-800 text-slate-400 font-mono';
            document.getElementById('responseUrl').textContent = '';
            document.getElementById('responseJson').textContent = 'Selecione ou envie uma requisição para inspecionar a resposta.';
        }

        function copySnippet() {
            const text = document.getElementById('frontendSnippet').innerText;
            navigator.clipboard.writeText(text);
        }

        window.addEventListener('DOMContentLoaded', () => {
            document.getElementById('baseUrlLabel').textContent = window.location.origin;
            renderCategories();
            renderEndpoints();
            runSandbox('GET', '/api/health');
        });
    </script>
</body>
</html>`;
}

module.exports = { API_CATALOG, renderDocsHtml };
