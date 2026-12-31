const { exec } = require('child_process');
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Middlewares de autenticação e isolamento multi-campus (Firebase ID Token)
const {
    requireIfprAuth,
    requireCampusAccess,
    verifyTokenPayload,
    ASSIS_CAMPUS_ID,
    ASSIS_EXCLUSIVE_EMAIL
} = require('./middleware/campusAuth');

const util = require('util');
const execPromise = util.promisify(exec);

const archiver = require('archiver');
const { gerarMdxTurmas } = require('./mdx-generators/turmas.js');
const { gerarMdxSalas } = require('./mdx-generators/salas.js');
const { gerarMdxDocentes, gerarDocenteMdx, slugifyName } = require('./mdx-generators/docentes.js');

const multer = require('multer');
const xml2js = require('xml2js');
const { parse: parseCsvSync } = require('csv-parse/sync');

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 15 * 1024 * 1024 }
});

function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeHttpUrl(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
        const parsed = new URL(raw.trim());
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.href.slice(0, 500);
        }
        return null;
    } catch {
        return null;
    }
}

function sanitizeVersionFolder(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
    if (!cleaned || cleaned.includes('..')) return '';
    return cleaned.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
}

const { buildConstraintsFromConfig } = require('./src/novobuilder.js');
const { aprimorarConteudoFet } = require('./src/fet-enhancer/index.js');
const { LoadDataFull } = require('./src/data/LoadDataFull.js');
const { createInMemoryDb } = require('./src/mockDb.js');
const { API_CATALOG, renderDocsHtml } = require('./src/docsPage.js');

require('dotenv').config();

// --- Configuração ---
const app = express();
app.set('trust proxy', 1);
const port = process.env.PORT || 3000;
const mongoUrl = process.env.MONGODB_URI;
const dbName = 'fet-data';

const getValue = (obj, key) => obj?.[key]?.[0] || null;

// --- MAPA DE CATEGORIZAÇÃO DEFINITIVO ---
const CONSTRAINT_MAPPING = {
    // teacherRules -> docente
    'ConstraintTeacherNotAvailableTimes': 'docente',
    'ConstraintTeachersMaxDaysPerWeek': 'docente',
    'ConstraintTeacherMaxDaysPerWeek': 'docente',
    'ConstraintTeacherMinRestingHours': 'docente',
    'ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags': 'docente',

    // classRules -> turma
    'ConstraintStudentsSetNotAvailableTimes': 'turma',
    'ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour': 'turma',
    'ConstraintStudentsSetIntervalMaxDaysPerWeek': 'turma',
    'ConstraintStudentsSetMaxGapsPerWeek': 'turma',
    'ConstraintStudentsSetMaxHoursDaily': 'turma',
    'ConstraintStudentsSetMinHoursDaily': 'turma',
    'ConstraintStudentsSetHomeRooms': 'turma',

    // courseRules -> disciplina
    'ActivitiesSameStartTime': 'disciplina',
    'ConstraintTwoActivitiesGrouped': 'disciplina',
    'ConstraintTwoActivitiesOrderedIfSameDay': 'disciplina',
    'ConstraintMinDaysBetweenActivities': 'disciplina',
    'ConstraintTwoActivitiesConsecutive': 'disciplina',

    // genericRules
    'ConstraintBasicCompulsoryTime': 'geral',
    'ConstraintBreakTimes': 'geral',
    'ConstraintActivitiesOccupyMaxTimeSlotsFromSelection': 'disciplina',
    'ConstraintActivitiesPreferredStartingTimes': 'disciplina',
    'ConstraintActivitiesSameStartingDay': 'disciplina',
    'ConstraintActivityPreferredStartingTime': 'disciplina',
    'ConstraintActivityPreferredStartingTimes': 'disciplina',
    'ConstraintMinGapsBetweenActivities': 'disciplina',

    // Regras de Espaço
    'ConstraintSubjectPreferredRooms': 'disciplina',
    'ConstraintActivityPreferredRoom': 'disciplina',
    'BasicCompulsorySpace': 'geral',

    // Casos especiais
    'ConstraintActivitiesPreferredTimeSlots': 'geral',
};

function mapConstraintToRule(constraintType, constraintData) {
    let targetGroup = CONSTRAINT_MAPPING[constraintType] || 'geral';

    const rule = {
        type: constraintType,
        targetGroup: targetGroup,
        weight: getValue(constraintData, 'Weight_Percentage'),
        active: getValue(constraintData, 'Active') === 'true',
        details: {},
    };

    for (const key in constraintData) {
        if (key !== '$' && key !== 'Weight_Percentage' && key !== 'Active') {
            if (Array.isArray(constraintData[key]) && typeof constraintData[key][0] === 'object' && constraintData[key][0] !== null) {
                rule.details[key] = constraintData[key].map(item => {
                    const simplifiedItem = {};
                    for (const subKey in item) {
                        if (subKey !== '$') simplifiedItem[subKey] = getValue(item, subKey);
                    }
                    return simplifiedItem;
                });
            } else {
                rule.details[key] = getValue(constraintData, key);
            }
        }
    }

    if (rule.details.Teacher) {
        rule.targetGroup = 'docente';
    }

    return rule;
}

// --- CORS & Rate Limiting ---
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // limit each IP to 500 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas requisições originadas deste IP. Tente novamente mais tarde.' }
});

app.use(limiter);

const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

const allowedOrigins = Array.from(new Set([
    'https://permuta-horario-ifpr-assis.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173',
    ...envOrigins
]));

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin) {
            return callback(null, true);
        }
        const isDev = process.env.NODE_ENV === 'development';
        const isAllowedList = allowedOrigins.includes(origin);
        let isRunApp = false;
        try {
            const parsed = new URL(origin);
            isRunApp = parsed.protocol === 'https:' && parsed.hostname.endsWith('.run.app');
        } catch {
            isRunApp = false;
        }
        if (isDev || isAllowedList || isRunApp) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Campus-Id', 'X-User-Email'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
};

app.use(cors(corsOptions));
console.log(`CORS & Security RateLimit: Configurados (${process.env.NODE_ENV || 'development'})`);

app.use(express.json({ limit: '50mb' }));

let db;

function parseDocentesCsv(csvString, campusId = ASSIS_CAMPUS_ID) {
    if (!csvString || typeof csvString !== 'string') return [];

    const cleanStr = csvString.replace(/^\uFEFF/, '').trim();
    if (!cleanStr) return [];

    const firstLine = cleanStr.split(/\r?\n/, 1)[0] || '';
    const delimiter = firstLine.includes(';') ? ';' : ',';

    let records = [];
    try {
        records = parseCsvSync(cleanStr, {
            columns: true,
            delimiter,
            skip_empty_lines: true,
            trim: true,
            bom: true,
            relax_column_count: true
        });
    } catch (err) {
        console.warn('[parseDocentesCsv] Falha ao analisar CSV:', err.message);
        return [];
    }

    const toSafeNumber = (val) => {
        const n = Number(String(val ?? '').replace(',', '.').trim());
        return Number.isFinite(n) && n >= 0 ? n : 0;
    };

    const pick = (row, keys) => {
        for (const k of keys) {
            if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
                return String(row[k]).trim();
            }
        }
        return '';
    };

    const results = [];
    for (const row of records) {
        const nome = pick(row, ['Nome', 'nome', 'Teacher', 'teacher']).slice(0, 200);
        if (!nome) continue;

        results.push({
            nome,
            Teacher: nome,
            siape: pick(row, ['SIAPE', 'siape']).slice(0, 32),
            email: pick(row, ['E-mail', 'Email', 'email']).toLowerCase().slice(0, 200),
            area: pick(row, ['Área', 'Area', 'area']).slice(0, 120),
            macroarea: pick(row, ['Macroárea', 'Macroarea', 'macroarea']).slice(0, 120),
            regime: pick(row, ['Regime', 'regime']).slice(0, 32),
            situacao: pick(row, ['Situação', 'Situacao', 'situacao']).slice(0, 60),
            funcao: pick(row, ['Função (FG/CD)', 'Função', 'Funcao', 'funcao']).slice(0, 160) || 'Nenhuma',
            limiteMinimo: toSafeNumber(pick(row, ['Limite Mínimo (h/a)', 'limiteMinimo'])),
            limiteMaximo: toSafeNumber(pick(row, ['Limite Máximo (h/a)', 'limiteMaximo'])),
            metaCH: toSafeNumber(pick(row, ['Meta CH (h/a)', 'metaCH'])),
            campus: pick(row, ['Campus', 'campus']).slice(0, 100) || 'Assis',
            campusId: campusId || ASSIS_CAMPUS_ID,
            updatedAt: new Date()
        });
    }

    return results;
}

async function seedDocentesFromCsvIfEmpty(database) {
    if (!database) return;
    try {
        const count = await database.collection('docentes_info').countDocuments({ campusId: ASSIS_CAMPUS_ID });
        if (count > 0) {
            console.log(`[Docentes Info] Coleção 'docentes_info' já possui ${count} registros para ${ASSIS_CAMPUS_ID}.`);
            return;
        }

        const candidatePaths = [
            path.join(__dirname, 'public/assets/aistudio/docentes_ativos_limites_ensino_13ba7944.csv'),
            path.join(process.cwd(), 'public/assets/aistudio/docentes_ativos_limites_ensino_13ba7944.csv')
        ];
        let csvContent = null;
        for (const p of candidatePaths) {
            if (fs.existsSync(p)) {
                csvContent = fs.readFileSync(p, 'utf-8');
                break;
            }
        }

        if (!csvContent) {
            console.warn('[Docentes Info] Arquivo CSV inicial não encontrado para auto-seed.');
            return;
        }

        const docentes = parseDocentesCsv(csvContent, ASSIS_CAMPUS_ID);
        if (docentes.length > 0) {
            for (const doc of docentes) {
                await database.collection('docentes_info').updateOne(
                    { campusId: ASSIS_CAMPUS_ID, nome: doc.nome },
                    { $set: doc },
                    { upsert: true }
                );
            }
            console.log(`\x1b[32m%s\x1b[0m`, `[Docentes Info] Auto-seed concluído com sucesso: ${docentes.length} docentes cadastrados.`);
        }
    } catch (err) {
        console.warn('[Docentes Info] Aviso no auto-seed de docentes:', err.message);
    }
}

async function connectToDb() {
    if (!mongoUrl) {
        console.warn("\x1b[33m%s\x1b[0m", "[AI Studio] AVISO: MONGODB_URI não configurada no .env. Inicializando banco de dados mock em memória.");
        db = createInMemoryDb();
        app.locals.db = db;
        await seedDocentesFromCsvIfEmpty(db);
        return;
    }
    try {
        const client = new MongoClient(mongoUrl);
        await client.connect();
        db = client.db(dbName);
        app.locals.db = db;
        console.log("\x1b[32m%s\x1b[0m", `Conectado ao banco de dados '${dbName}' com sucesso.`);
        await seedDocentesFromCsvIfEmpty(db);
    } catch (err) {
        console.warn("\x1b[33m%s\x1b[0m", "AVISO: Falha ao conectar ao MongoDB remoto. Ativando fallback em memória.");
        db = createInMemoryDb();
        app.locals.db = db;
        await seedDocentesFromCsvIfEmpty(db);
    }
}

// --- Helpers de Permissão e Campus ---
function getCampusMemberInfo(campus, email) {
    if (!campus || !email) return { role: null, cursosGerenciados: [] };
    if (campus.criadoPorEmail === email || email === ASSIS_EXCLUSIVE_EMAIL) {
        return { role: 'admin_campus', cursosGerenciados: [] };
    }
    const membro = (campus.membros || []).find(m => m.email === email);
    if (!membro) return { role: null, cursosGerenciados: [] };
    return {
        role: membro.role || 'coordenador',
        cursosGerenciados: membro.cursosGerenciados || [],
    };
}

function requireCampusAdmin(req, res, next) {
    const email = req.authUser?.email;
    const { role } = getCampusMemberInfo(req.campus, email);
    if (role !== 'admin_campus') {
        return res.status(403).json({ error: 'Acesso restrito ao administrador do campus.' });
    }
    next();
}

/**
 * Para rotas de consulta (GET):
 * - Se vier Authorization Bearer, valida via Firebase e requireCampusAccess.
 * - Se NÃO vier Authorization, só libera se o campus solicitado existir,
 *   for publico === true, acessoExclusivoEmail === null e nunca for assis-chateaubriand.
 */
async function requireCampusReadAccess(req, res, next) {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
        return requireIfprAuth(req, res, () => requireCampusAccess(req, res, next));
    }

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const requestedCampus = (req.headers['x-campus-id'] || req.query.campusId || '').toString().trim().toLowerCase();
    if (!requestedCampus) {
        return res.status(401).json({ error: 'Token de autenticação ou campusId público é obrigatório.' });
    }
    if (requestedCampus === ASSIS_CAMPUS_ID && process.env.LOCK_ASSIS === 'true') {
        return res.status(403).json({
            error: 'Acesso temporariamente exclusivo ao Prof. Vagner para o Campus Assis Chateaubriand.'
        });
    }

    try {
        const query = { slug: requestedCampus };
        if (process.env.LOCK_ASSIS === 'true') {
            query.publico = true;
            query.acessoExclusivoEmail = null;
        }
        const campus = await db.collection('campi').findOne(query);

        if (!campus) {
            return res.status(403).json({ error: 'Campus privado ou não encontrado.' });
        }

        req.campus = campus;
        req.campusId = campus.slug;
        next();
    } catch (err) {
        return res.status(500).json({ error: 'Erro ao validar acesso público ao campus.' });
    }
}

// --- Helpers de Negócio ---
function gerarResumoDetalhado(anterior, novo) {
    const alteracoes = [];
    const camposParaVerificar = {
        'Day': 'Dia',
        'Hour': 'Hora',
        'Teachers': 'Professor(es)',
        'Room': 'Sala/Laboratório',
        'Subject': 'Disciplina',
        'Students Sets': 'Turma'
    };

    for (const [chave, nomeAmigavel] of Object.entries(camposParaVerificar)) {
        const valorAnterior = anterior[chave] || '';
        const valorNovo = novo[chave] || '';
        if (valorAnterior !== valorNovo) {
            alteracoes.push(`${nomeAmigavel} alterado de "${valorAnterior}" para "${valorNovo}".`);
        }
    }

    if (alteracoes.length === 0) {
        return ["Nenhuma alteração de valor detectada."];
    }
    return alteracoes;
}

const IGNORED_TEACHER_KEYS = new Set([
    '',
    'adefinir',
    'semprofessor',
    'nenhum',
    'na',
    'tbd',
    'null',
    'undefined'
]);

function normalizeTeacherKey(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');
}

function parseTeachersList(teachersInput) {
    const rawItems = Array.isArray(teachersInput) ? teachersInput : [teachersInput];
    const seen = new Set();
    const result = [];

    for (const item of rawItems) {
        if (typeof item !== 'string') continue;
        const parts = item.split('+');
        for (const part of parts) {
            const cleaned = part.trim().replace(/\s+/g, ' ').slice(0, 200);
            const key = normalizeTeacherKey(cleaned);
            if (!key || IGNORED_TEACHER_KEYS.has(key) || seen.has(key)) continue;
            seen.add(key);
            result.push(cleaned);
        }
    }

    return result;
}

function sanitizeDocUpdateFields(obj) {
    const clean = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return clean;
    for (const [key, value] of Object.entries(obj)) {
        if (key.startsWith('$') || key.includes('.')) continue;
        if (key === 'id' || key === '_id' || key === 'campusId') continue;
        clean[key] = value;
    }
    return clean;
}

/**
 * Garante que todos os docentes informados estejam cadastrados na coleção 'professores'
 * para o campusId e semestre específicos. Preenche Comments com o e-mail de docentes_info
 * caso exista registro compatível no campus.
 */
async function ensureProfessoresCadastrados(database, campusId, semestre, teachersInput) {
    if (!database || !campusId || !semestre || typeof semestre !== 'string') return [];
    const nomes = parseTeachersList(teachersInput);
    if (nomes.length === 0) return [];

    const isAssis = campusId === ASSIS_CAMPUS_ID;
    const scopeFilter = isAssis
        ? { $or: [{ campusId: ASSIS_CAMPUS_ID }, { campusId: { $exists: false } }] }
        : { campusId };

    const existingDocs = await database.collection('professores').find({
        semestre,
        ...scopeFilter
    }).toArray();

    const existingKeys = new Set(existingDocs.map(d => normalizeTeacherKey(d.Teacher)));
    const faltantes = nomes.filter(nome => !existingKeys.has(normalizeTeacherKey(nome)));
    if (faltantes.length === 0) return [];

    const infoDocs = await database.collection('docentes_info').find(scopeFilter).toArray();
    const infoEmailMap = new Map();
    for (const doc of infoDocs) {
        const key = normalizeTeacherKey(doc.nome || doc.Teacher);
        if (key && typeof doc.email === 'string' && doc.email.trim()) {
            infoEmailMap.set(key, doc.email.trim());
        }
    }

    const novosProfessores = [];
    for (const nome of faltantes) {
        const key = normalizeTeacherKey(nome);
        const emailDocente = infoEmailMap.get(key) || '';
        const upsertRes = await database.collection('professores').updateOne(
            { campusId, semestre, Teacher: nome },
            {
                $setOnInsert: {
                    Teacher: nome,
                    Comments: emailDocente,
                    semestre,
                    campusId
                }
            },
            { upsert: true }
        );
        if (upsertRes?.upsertedId || upsertRes?.upsertedCount > 0) {
            novosProfessores.push(nome);
            existingKeys.add(key);
        }
    }

    if (novosProfessores.length > 0) {
        console.log(`[Professores] Auto-cadastro em ${campusId}/${semestre}: ${novosProfessores.join(', ')}`);
    }

    return novosProfessores;
}

async function isSemestreValido(db, campusId, semestre) {
    if (!campusId || !semestre || typeof semestre !== 'string') return false;

    const [emSemestres, emHorarios, emRegras, noCampus] = await Promise.all([
        db.collection('semestres').findOne({ campusId, nome: semestre }),
        db.collection('horarios').findOne({ campusId, semestre }, { projection: { _id: 1 } }),
        db.collection('regras').findOne({ campusId, semestre }, { projection: { _id: 1 } }),
        db.collection('campi').findOne({ slug: campusId, semestres: semestre }, { projection: { _id: 1 } }),
    ]);

    return Boolean(emSemestres || emHorarios || emRegras || noCampus);
}

// --- Rotas Básicas / Health & Dashboard ---
app.get('/api/test', (req, res) => {
    res.json({ message: 'Parabéns! A API está funcionando!' });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Serviço ativo.', uptime: process.uptime(), timestamp: new Date() });
});

app.get('/api/docs', (req, res) => {
    res.status(200).json({
        title: 'IFPR Horários FET Backend API',
        version: '1.0.0',
        auth: {
            type: 'Bearer (Firebase ID Token)',
            domain: '@ifpr.edu.br',
            headers: ['Authorization', 'X-Campus-Id']
        },
        totalEndpoints: API_CATALOG.length,
        endpoints: API_CATALOG
    });
});

app.get('/api/manual', (req, res) => {
    const manualPath = path.join(__dirname, 'MANUAL_FRONTEND_API.md');
    if (!fs.existsSync(manualPath)) {
        return res.status(404).json({ error: 'Manual não encontrado.' });
    }
    const content = fs.readFileSync(manualPath, 'utf-8');
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    if (req.query.download === '1' || req.query.download === 'true') {
        res.setHeader('Content-Disposition', 'attachment; filename="MANUAL_FRONTEND_API.md"');
    }
    res.status(200).send(content);
});

app.get('/', (req, res) => {
    res.type('html').send(renderDocsHtml(port));
});

// =========================================================================
// ROTAS DE CAMPUS (/api/campi)
// =========================================================================

app.get('/api/campi/meu-campus', requireIfprAuth, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const email = req.authUser.email;

    try {
        let campus = null;
        if (email === ASSIS_EXCLUSIVE_EMAIL) {
            campus = await db.collection('campi').findOne({ slug: ASSIS_CAMPUS_ID });
        } else {
            campus = await db.collection('campi').findOne({
                $or: [{ criadoPorEmail: email }, { 'membros.email': email }]
            });
        }

        if (!campus) {
            return res.status(404).json({ campus: null, code: 'CAMPUS_NOT_REGISTERED' });
        }

        res.status(200).json({ campus });
    } catch (error) {
        console.error("[GET /api/campi/meu-campus] Erro:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

app.post('/api/campi', requireIfprAuth, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const email = req.authUser.email;
    const {
        nome,
        sigla,
        slug,
        cidade,
        semestreInicial,
        turnos,
        horariosGrade,
        turmasIniciais,
        publico,
        repositorio,
        versaoHorario,
        subpastaVersao
    } = req.body;

    try {
        if (!nome || !sigla || !slug) {
            return res.status(400).json({ error: 'Nome, sigla e slug do campus são obrigatórios.' });
        }

        const slugNormalized = slug.toString().toLowerCase().trim();
        if (!/^[a-z0-9-]+$/.test(slugNormalized)) {
            return res.status(400).json({ error: 'Slug inválido. Utilize apenas letras minúsculas, números e hífens.' });
        }

        if ((slugNormalized === ASSIS_CAMPUS_ID || slugNormalized.includes('assis')) && email !== ASSIS_EXCLUSIVE_EMAIL) {
            return res.status(403).json({ error: 'Não é permitido cadastrar ou utilizar o slug de Assis Chateaubriand.' });
        }

        const existingCampus = await db.collection('campi').findOne({ slug: slugNormalized });
        if (existingCampus) {
            return res.status(409).json({ error: 'Já existe um campus cadastrado com este slug.' });
        }

        const versaoClean = sanitizeVersionFolder(versaoHorario || subpastaVersao || semestreInicial || '');

        const newCampus = {
            slug: slugNormalized,
            nome: nome.toString().trim(),
            sigla: sigla.toString().toUpperCase().trim(),
            cidade: (cidade || '').toString().trim(),
            criadoPorEmail: email,
            acessoExclusivoEmail: null,
            membros: [{ email, role: 'admin_campus', cursosGerenciados: [] }],
            turnos: Array.isArray(turnos) && turnos.length > 0 ? turnos : ['diurno', 'noturno'],
            horariosGrade: horariosGrade || { diurno: [], noturno: [] },
            semestres: semestreInicial ? [semestreInicial] : [],
            semestreAtivo: semestreInicial || '',
            repositorio: typeof repositorio === 'string' ? repositorio.trim().slice(0, 300) : '',
            versaoHorario: versaoClean,
            subpastaVersao: versaoClean,
            publico: Boolean(publico),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await db.collection('campi').insertOne(newCampus);

        if (semestreInicial) {
            await db.collection('semestres').updateOne(
                { campusId: slugNormalized, nome: semestreInicial },
                { $setOnInsert: { campusId: slugNormalized, nome: semestreInicial, createdAt: new Date() } },
                { upsert: true }
            );

            if (Array.isArray(turmasIniciais) && turmasIniciais.length > 0) {
                const turmasDocs = turmasIniciais
                    .map(t => t && t.toString().trim())
                    .filter(Boolean)
                    .map(Year => ({ Year, Comments: '', campusId: slugNormalized, semestre: semestreInicial }));
                if (turmasDocs.length > 0) {
                    await db.collection('turmas').insertMany(turmasDocs);
                }
            }
        }

        await db.collection('logs_alteracoes').insertOne({
            timestamp: new Date(),
            usuario: email,
            campusId: slugNormalized,
            semestre: semestreInicial || 'Sistema',
            turma: 'Sistema',
            resumoAlteracoes: [`Campus "${newCampus.nome}" (${slugNormalized}) cadastrado.`],
        });

        res.status(201).json({ campus: newCampus });
    } catch (error) {
        console.error("[POST /api/campi] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao criar campus.' });
    }
});

app.put('/api/campi/meu-campus', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;
    const { nome, sigla, cidade, turnos, horariosGrade, publico, semestreAtivo, repositorio, versaoHorario, subpastaVersao } = req.body;

    try {
        const updateFields = { updatedAt: new Date() };
        if (nome !== undefined) updateFields.nome = nome.toString().trim().slice(0, 200);
        if (sigla !== undefined) updateFields.sigla = sigla.toString().toUpperCase().trim().slice(0, 30);
        if (cidade !== undefined) updateFields.cidade = cidade.toString().trim().slice(0, 120);
        if (Array.isArray(turnos)) updateFields.turnos = turnos;
        if (horariosGrade !== undefined) updateFields.horariosGrade = horariosGrade;
        if (semestreAtivo !== undefined) updateFields.semestreAtivo = String(semestreAtivo).trim().slice(0, 40);
        if (repositorio !== undefined) {
            updateFields.repositorio = typeof repositorio === 'string' ? repositorio.trim().slice(0, 300) : '';
        }
        if (versaoHorario !== undefined || subpastaVersao !== undefined) {
            const rawVer = versaoHorario !== undefined ? versaoHorario : subpastaVersao;
            const versaoClean = sanitizeVersionFolder(String(rawVer || ''));
            updateFields.versaoHorario = versaoClean;
            updateFields.subpastaVersao = versaoClean;
        }

        if (campusId === ASSIS_CAMPUS_ID) {
            updateFields.publico = false;
        } else if (typeof publico === 'boolean') {
            updateFields.publico = publico;
        }

        await db.collection('campi').updateOne({ slug: campusId }, { $set: updateFields });
        const campus = await db.collection('campi').findOne({ slug: campusId });

        res.status(200).json({ campus });
    } catch (error) {
        console.error("[PUT /api/campi/meu-campus] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao atualizar campus.' });
    }
});

app.get('/api/campi/publicos', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const query = { publico: true, acessoExclusivoEmail: null };
        if (process.env.LOCK_ASSIS === 'true') {
            query.slug = { $ne: ASSIS_CAMPUS_ID };
        }

        const campi = await db.collection('campi').find(
            query,
            {
                projection: { _id: 0, slug: 1, nome: 1, sigla: 1, cidade: 1, semestreAtivo: 1 }
            }
        ).toArray();

        res.status(200).json(campi);
    } catch (error) {
        console.error("[GET /api/campi/publicos] Erro:", error);
        res.status(500).json({ error: 'Erro ao buscar campi públicos.' });
    }
});

// =========================================================================
// ROTAS DE SEMESTRES
// =========================================================================

app.get('/api/semestres', requireCampusReadAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const [daColecaoSemestres, dasRegras, dosHorarios] = await Promise.all([
            db.collection('semestres').distinct('nome', { campusId }),
            db.collection('regras').distinct('semestre', { campusId }),
            db.collection('horarios').distinct('semestre', { campusId }),
        ]);

        const todos = new Set([
            ...(req.campus?.semestres || []),
            ...daColecaoSemestres,
            ...dasRegras,
            ...dosHorarios
        ].filter(Boolean));

        res.status(200).json(Array.from(todos).sort().reverse());
    } catch (error) {
        console.error("[GET /api/semestres] Erro:", error);
        res.status(500).json({ error: 'Erro ao buscar lista de semestres.' });
    }
});

app.post('/api/semestres', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;
    const { semestre } = req.body;

    if (!semestre || typeof semestre !== 'string' || !semestre.trim()) {
        return res.status(400).json({ error: 'O campo semestre é obrigatório.' });
    }

    const nomeSemestre = semestre.trim();

    try {
        await db.collection('semestres').updateOne(
            { campusId, nome: nomeSemestre },
            { $setOnInsert: { campusId, nome: nomeSemestre, createdAt: new Date() } },
            { upsert: true }
        );

        const campusUpdate = {
            $addToSet: { semestres: nomeSemestre },
            $set: { updatedAt: new Date() }
        };
        if (!req.campus?.semestreAtivo) {
            campusUpdate.$set.semestreAtivo = nomeSemestre;
        }
        await db.collection('campi').updateOne({ slug: campusId }, campusUpdate);

        await db.collection('logs_alteracoes').insertOne({
            timestamp: new Date(),
            usuario: req.authUser.email,
            campusId,
            semestre: nomeSemestre,
            turma: 'Sistema',
            resumoAlteracoes: [`Semestre '${nomeSemestre}' criado no campus '${campusId}'.`],
        });

        res.status(201).json({ message: 'Semestre criado com sucesso.', semestre: nomeSemestre });
    } catch (error) {
        console.error("[POST /api/semestres] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao criar semestre.' });
    }
});

app.post('/api/semestres/inicializar', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { semestreOrigem, semestreDestino, usuario, turnos, overwriteSelections, turmasSelecionadas } = req.body;
        const usuarioLogado = usuario || req.authUser.email || 'Sistema';
        const turnosSelecionados = turnos || [];
        const overwrites = overwriteSelections || { regras: false, horarios: false, metadados: false };

        if (!semestreOrigem || !semestreDestino) {
            return res.status(400).json({ error: 'Semestre de origem e destino são obrigatórios.' });
        }
        if (semestreOrigem === semestreDestino) {
            return res.status(400).json({ error: 'O semestre de origem e destino não podem ser iguais.' });
        }

        console.log(`[INICIALIZAR SEMESTRE][${campusId}] Cópia de '${semestreOrigem}' para '${semestreDestino}'...`);

        const colecoesMetadados = ['professores', 'turmas', 'salas', 'disciplinas', 'atividades_fet'];
        const stats = { regras: 0, horarios: 0, metadados: 0, pulados: [] };

        const temDados = async (colecao, semestre) => {
            const count = await db.collection(colecao).countDocuments({ campusId, semestre });
            return count > 0;
        };

        const temDadosMetadados = async (semestre) => {
            for (const col of colecoesMetadados) {
                if (await temDados(col, semestre)) return true;
            }
            return false;
        };

        // --- FASE 2: PROCESSAR METADADOS ---
        const existeMetadados = await temDadosMetadados(semestreDestino);
        if (overwrites.metadados || !existeMetadados) {
            if (overwrites.metadados) {
                for (const col of colecoesMetadados) {
                    await db.collection(col).deleteMany({ campusId, semestre: semestreDestino });
                }
            }

            for (const colName of colecoesMetadados) {
                const queryMetadados = { campusId, semestre: semestreOrigem };

                if (turmasSelecionadas && Array.isArray(turmasSelecionadas)) {
                    if (turmasSelecionadas.length === 0) {
                        if (colName === 'turmas' || colName === 'atividades_fet') continue;
                    } else {
                        if (colName === 'turmas') {
                            queryMetadados.Year = { $in: turmasSelecionadas };
                        } else if (colName === 'atividades_fet') {
                            queryMetadados.students = { $in: turmasSelecionadas };
                        }
                    }
                }

                const docs = await db.collection(colName).find(queryMetadados).toArray();
                if (docs.length > 0) {
                    const novosDocs = docs.map(d => {
                        const { _id, ...docSemId } = d;
                        return { ...docSemId, campusId, semestre: semestreDestino };
                    });
                    await db.collection(colName).insertMany(novosDocs);
                    stats.metadados += novosDocs.length;
                }
            }
        } else {
            stats.pulados.push('Metadados');
        }

        // --- FASE 3: PROCESSAR HORÁRIOS ---
        const existeHorarios = await temDados('horarios', semestreDestino);
        if (overwrites.horarios || !existeHorarios) {
            if (overwrites.horarios && turnosSelecionados.length > 0) {
                const queryLimpeza = { campusId, semestre: semestreDestino };
                const condicoesLimpeza = [];
                if (turnosSelecionados.includes('diurno')) condicoesLimpeza.push({ Hour: { $lt: '19:00' } });
                if (turnosSelecionados.includes('noturno')) condicoesLimpeza.push({ Hour: { $gte: '19:00' } });

                if (condicoesLimpeza.length > 0) {
                    queryLimpeza.$or = condicoesLimpeza;
                    await db.collection('horarios').deleteMany(queryLimpeza);
                }
            }

            if (turnosSelecionados.length > 0) {
                const queryHorarios = { campusId, semestre: semestreOrigem };
                let copiarHorarios = true;

                if (turmasSelecionadas && Array.isArray(turmasSelecionadas)) {
                    if (turmasSelecionadas.length === 0) {
                        copiarHorarios = false;
                    } else {
                        queryHorarios['Students Sets'] = { $in: turmasSelecionadas };
                    }
                }

                if (copiarHorarios) {
                    const condicoesTurno = [];
                    if (turnosSelecionados.includes('diurno')) condicoesTurno.push({ Hour: { $lt: '19:00' } });
                    if (turnosSelecionados.includes('noturno')) condicoesTurno.push({ Hour: { $gte: '19:00' } });

                    if (condicoesTurno.length > 0) {
                        queryHorarios.$or = condicoesTurno;
                        const horariosParaCopiar = await db.collection('horarios').find(queryHorarios).toArray();
                        if (horariosParaCopiar.length > 0) {
                            const novosHorarios = horariosParaCopiar.map(h => {
                                const { _id, ...horarioSemId } = h;
                                return { ...horarioSemId, campusId, semestre: semestreDestino };
                            });
                            const resultH = await db.collection('horarios').insertMany(novosHorarios);
                            stats.horarios = resultH.insertedCount;
                        }
                    }
                }
            }
        } else {
            stats.pulados.push('Horários');
        }

        // --- FASE 4: PROCESSAR REGRAS ---
        const existeRegras = await temDados('regras', semestreDestino);
        if (overwrites.regras || !existeRegras) {
            if (overwrites.regras) {
                await db.collection('regras').deleteMany({ campusId, semestre: semestreDestino });
            }

            const regrasParaCopiar = await db.collection('regras').find({
                campusId,
                semestre: semestreOrigem,
                targetGroup: { $ne: 'docente' }
            }).toArray();

            let regrasFiltradas = regrasParaCopiar;
            if (turmasSelecionadas && Array.isArray(turmasSelecionadas)) {
                regrasFiltradas = regrasParaCopiar.filter(regra => {
                    if (regra.targetGroup === 'turma') {
                        const turmaDaRegra = regra.details?.Students || regra.details?.Students_Set || regra.details?.['Students Sets'];
                        if (turmaDaRegra && !turmasSelecionadas.includes(turmaDaRegra)) {
                            return false;
                        }
                    }
                    return true;
                });
            }

            if (regrasFiltradas.length > 0) {
                const novasRegras = regrasFiltradas.map(regra => {
                    const { _id, ...regraSemId } = regra;
                    return { ...regraSemId, campusId, semestre: semestreDestino };
                });
                const resultR = await db.collection('regras').insertMany(novasRegras);
                stats.regras = resultR.insertedCount;
            }
        } else {
            stats.pulados.push('Regras');
        }

        // Registra semestre destino na coleção semestres e no documento do campus
        await db.collection('semestres').updateOne(
            { campusId, nome: semestreDestino },
            { $setOnInsert: { campusId, nome: semestreDestino, createdAt: new Date() } },
            { upsert: true }
        );
        await db.collection('campi').updateOne(
            { slug: campusId },
            { $addToSet: { semestres: semestreDestino }, $set: { updatedAt: new Date() } }
        );

        await db.collection('logs_alteracoes').insertOne({
            timestamp: new Date(),
            usuario: usuarioLogado,
            campusId,
            semestre: semestreDestino,
            turma: 'Sistema',
            resumoAlteracoes: [
                `Inicialização parcial para '${semestreDestino}' concluída.`,
                `Dados copiados: Horários (${stats.horarios}), Regras (${stats.regras}), Metadados (${stats.metadados}).`,
                `Dados preservados (pulados): ${stats.pulados.join(', ') || 'Nenhum'}.`
            ],
            detalhes: { ...stats, turnos: turnosSelecionados, overwrites, turmasSelecionadas: turmasSelecionadas ? turmasSelecionadas.length : 'Todas' }
        });

        res.status(201).json({
            message: `Semestre '${semestreDestino}' inicializado com sucesso!`,
            stats
        });
    } catch (error) {
        console.error("[POST /api/semestres/inicializar] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao inicializar o novo semestre.' });
    }
});

// =========================================================================
// ROTAS DE HORÁRIOS, TURMAS, PROFESSORES E LOGS
// =========================================================================

app.get('/api/horarios/:turma', requireCampusReadAccess, async (req, res) => {
    const { turma } = req.params;
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });

    try {
        const pipeline = [
            {
                $match: { campusId, 'Students Sets': turma, semestre }
            },
            {
                $lookup: {
                    from: 'atividades',
                    let: { subject: '$Subject', student_set: '$Students Sets' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$Subject', '$$subject'] },
                                        { $eq: ['$Students Sets', '$$student_set'] },
                                        campusId === ASSIS_CAMPUS_ID
                                            ? { $or: [{ $eq: ['$campusId', campusId] }, { $eq: [{ $ifNull: ['$campusId', null] }, null] }] }
                                            : { $eq: ['$campusId', campusId] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'detalhesAtividade'
                }
            },
            {
                $unwind: {
                    path: '$detalhesAtividade',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    id: { $toString: '$_id' },
                    turma: '$Students Sets',
                    disciplina: '$Subject',
                    professores: '$Teachers',
                    dia: '$Day',
                    hora: '$Hour',
                    sala: '$Room',
                    duracao: '$detalhesAtividade.Total Duration',
                    _id: 0
                }
            }
        ];

        const horarioCompleto = await db.collection('horarios').aggregate(pipeline).toArray();

        if (horarioCompleto.length === 0) {
            return res.status(404).json({ message: `Nenhum horário encontrado para a turma '${turma}'. Verifique o código da turma.` });
        }

        res.status(200).json(horarioCompleto);
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "Erro ao buscar horário:", error);
        res.status(500).json({ error: 'Ocorreu um erro interno no servidor.' });
    }
});

app.get('/api/logs/:turma', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const logs = await db.collection('logs_alteracoes')
            .find({ campusId, turma: req.params.turma, semestre })
            .sort({ timestamp: -1 })
            .toArray();
        res.status(200).json(logs);
    } catch (error) {
        console.error("Erro ao buscar logs:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

app.get('/api/logs', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const logs = await db.collection('logs_alteracoes')
            .find({ campusId, semestre })
            .sort({ timestamp: -1 })
            .toArray();
        res.status(200).json(logs);
    } catch (error) {
        console.error("Erro ao buscar logs:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

async function validarIntersticio(db, grade, semestre, campusId) {
    console.log(`Iniciando validação de interstício de 11 horas (campus: ${campusId}, semestre: ${semestre})...`);

    const affectedProfessors = new Set();
    let affectedTurma = null;

    for (const columnId in grade.columns) {
        const column = grade.columns[columnId];
        if (!column || !Array.isArray(column.items)) continue;

        for (const item of column.items) {
            if (item && item.content && item.content.professores) {
                if (!affectedTurma) affectedTurma = item.content.turma;
                item.content.professores.toString().split('+').forEach(p => affectedProfessors.add(p.trim()));
            }
        }
    }

    if (affectedProfessors.size === 0) {
        return null;
    }

    const professorRegex = Array.from(affectedProfessors).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

    const otherTurmasSchedule = await db.collection('horarios').find({
        campusId,
        'Teachers': { $regex: new RegExp(professorRegex) },
        'Students Sets': { $ne: affectedTurma },
        'semestre': semestre
    }).toArray();

    const futureSchedule = [...otherTurmasSchedule];

    for (const columnId in grade.columns) {
        const [dia, hora] = columnId.split('|');
        const column = grade.columns[columnId];
        if (!column || !Array.isArray(column.items)) continue;

        for (const item of column.items) {
            if (item && item.content) {
                futureSchedule.push({
                    Day: dia,
                    Hour: hora,
                    Teachers: item.content.professores,
                });
            }
        }
    }

    const professoresComAulasCompletas = {};
    for (const aula of futureSchedule) {
        const nomesProfessores = aula.Teachers.toString().split('+');
        for (const professor of nomesProfessores) {
            const nomeLimpo = professor.trim();
            if (affectedProfessors.has(nomeLimpo)) {
                if (!professoresComAulasCompletas[nomeLimpo]) {
                    professoresComAulasCompletas[nomeLimpo] = [];
                }
                professoresComAulasCompletas[nomeLimpo].push({ dia: aula.Day, hora: aula.Hour });
            }
        }
    }

    const diasDaSemanaOrdenados = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];
    for (const professor in professoresComAulasCompletas) {
        const aulas = professoresComAulasCompletas[professor];
        aulas.sort((a, b) => {
            const indiceDiaA = diasDaSemanaOrdenados.indexOf(a.dia);
            const indiceDiaB = diasDaSemanaOrdenados.indexOf(b.dia);
            if (indiceDiaA !== indiceDiaB) return indiceDiaA - indiceDiaB;
            const horaInicioA = a.hora.split(' - ')[0];
            const horaInicioB = b.hora.split(' - ')[0];
            return horaInicioA.localeCompare(horaInicioB);
        });

        for (let i = 0; i < aulas.length - 1; i++) {
            const aulaAtual = aulas[i];
            const aulaSeguinte = aulas[i + 1];
            const indiceDiaAtual = diasDaSemanaOrdenados.indexOf(aulaAtual.dia);
            const indiceDiaSeguinte = diasDaSemanaOrdenados.indexOf(aulaSeguinte.dia);

            if (indiceDiaSeguinte === indiceDiaAtual + 1) {
                const horaFinalStr = aulaAtual.hora.split(' - ')[1];
                const horaInicialStr = aulaSeguinte.hora.split(' - ')[0];

                if (horaFinalStr && horaInicialStr && parseInt(horaFinalStr.split(':')[0], 10) >= 19) {
                    const horaFinal = new Date(`1970-01-01T${horaFinalStr}:00`);
                    const horaInicial = new Date(`1970-01-02T${horaInicialStr}:00`);
                    const diffHoras = (horaInicial - horaFinal) / (1000 * 60 * 60);

                    if (diffHoras < 5.66) {
                        return `A alteração quebra a regra de descanso de 11 horas para o professor ${professor}. (Trabalhou até ${horaFinalStr} em ${aulaAtual.dia} e começaria às ${horaInicialStr} em ${aulaSeguinte.dia}).`;
                    }
                }
            }
        }
    }

    return null;
}

app.post('/api/horarios', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { grade, usuario, semestre } = req.body;
    const campusId = req.campusId;
    const emailUsuario = req.authUser.email;

    if (!db) {
        return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });
    }

    if (!semestre || typeof semestre !== 'string') {
        return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório e deve ser uma string.' });
    }

    const semestreIsValid = await isSemestreValido(db, campusId, semestre);
    if (!semestreIsValid) {
        return res.status(400).json({ error: `O semestre '${semestre}' fornecido não é válido ou não existe neste campus.` });
    }

    if (!grade || !grade.columns) {
        return res.status(400).json({ error: 'Dados da grade inválidos ou ausentes.' });
    }

    // Verificação de autorização por membro do campus
    const { role, cursosGerenciados } = getCampusMemberInfo(req.campus, emailUsuario);
    if (role !== 'admin_campus' && role !== 'coordenador') {
        return res.status(403).json({ valido: false, message: 'Perfil de usuário sem permissão para editar horários.' });
    }

    try {
        const usuarioLogado = usuario || emailUsuario || 'Sistema';

        const idsParaAtualizar = [];
        const turmasNaGrade = new Set();

        for (const columnId in grade.columns) {
            const column = grade.columns[columnId];
            if (column && Array.isArray(column.items)) {
                for (const item of column.items) {
                    if (item?.content?.id && ObjectId.isValid(item.content.id)) {
                        idsParaAtualizar.push(new ObjectId(item.content.id));
                    }
                    if (item?.content?.turma) {
                        turmasNaGrade.add(item.content.turma);
                    }
                }
            }
        }

        if (role === 'coordenador' && cursosGerenciados.length > 0) {
            for (const turma of turmasNaGrade) {
                const temPermissao = cursosGerenciados.some(curso => turma.startsWith(curso));
                if (!temPermissao) {
                    return res.status(403).json({ valido: false, message: `Acesso negado. Sem permissão para editar a turma '${turma}'.` });
                }
            }
        }

        const erroValidacao = await validarIntersticio(db, grade, semestre, campusId);
        if (erroValidacao) {
            return res.status(400).json({ error: erroValidacao });
        }

        const estadoAnterior = await db.collection('horarios').find({
            _id: { $in: idsParaAtualizar },
            campusId,
            semestre
        }).toArray();

        const operations = [];

        for (const columnId in grade.columns) {
            const column = grade.columns[columnId];
            const [dia, hora] = column.id.split('|');

            if (!dia || hora === undefined) {
                console.warn(`AVISO: columnId inválido, não foi possível dividir por '|': ${columnId}`);
                continue;
            }

            for (const item of column.items) {
                if (item.content && item.content.id && ObjectId.isValid(item.content.id)) {
                    operations.push({
                        updateOne: {
                            filter: { _id: new ObjectId(item.content.id), campusId },
                            update: { $set: { Day: dia, Hour: hora } }
                        }
                    });
                }
            }
        }

        if (operations.length > 0) {
            const result = await db.collection('horarios').bulkWrite(operations);

            if (result.modifiedCount > 0) {
                const logEntry = {
                    timestamp: new Date(),
                    usuario: usuarioLogado,
                    campusId,
                    turma: estadoAnterior[0]?.['Students Sets'] || 'Desconhecida',
                    semestre,
                    resumoAlteracoes: [],
                    estadoAnterior: estadoAnterior.map(doc => ({ id: doc._id, disciplina: doc.Subject, dia: doc.Day, hora: doc.Hour })),
                    estadoNovo: operations.map(op => ({ id: op.updateOne.filter._id, dia: op.updateOne.update.$set.Day, hora: op.updateOne.update.$set.Hour })),
                };

                logEntry.estadoNovo.forEach(novo => {
                    const anterior = estadoAnterior.find(ant => ant._id.equals(novo.id));
                    if (anterior && (anterior.Day !== novo.dia || anterior.Hour !== novo.hora)) {
                        logEntry.resumoAlteracoes.push(
                            `Disciplina "${anterior.Subject}" movida de ${anterior.Day} (${anterior.Hour}) para ${novo.dia} (${novo.hora}).`
                        );
                    }
                });

                if (logEntry.resumoAlteracoes.length > 0) {
                    await db.collection('logs_alteracoes').insertOne(logEntry);
                }
            }
        }

        const professoresNaGrade = [];
        for (const doc of estadoAnterior) {
            if (typeof doc.Teachers === 'string') professoresNaGrade.push(doc.Teachers);
        }
        for (const columnId in grade.columns) {
            const column = grade.columns[columnId];
            if (column && Array.isArray(column.items)) {
                for (const item of column.items) {
                    const prof = item?.content?.Teachers || item?.content?.professores || item?.content?.professor;
                    if (typeof prof === 'string') professoresNaGrade.push(prof);
                }
            }
        }
        const novosProfessores = await ensureProfessoresCadastrados(db, campusId, semestre, professoresNaGrade);

        res.status(200).json({ message: 'Horário atualizado com sucesso!', novosProfessores });
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/horarios] Erro durante o salvamento:", error);
        res.status(500).json({ error: 'Ocorreu um erro interno ao salvar as alterações.' });
    }
});

app.get('/api/turmas', requireCampusReadAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });

    try {
        const turmas = await db.collection('horarios').distinct('Students Sets', { campusId, semestre });
        res.status(200).json(turmas.sort());
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "Erro ao buscar lista de turmas:", error);
        res.status(500).json({ error: 'Ocorreu um erro interno no servidor.' });
    }
});

app.post('/api/horarios/validar2', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;
    const { professor, dia, semestre } = req.body;

    if (!professor || !dia) {
        return res.status(400).json({ error: 'Dados insuficientes para validação (professor e dia são obrigatórios).' });
    }

    try {
        const matchStage = { campusId, 'Teachers': professor, 'Day': dia };
        if (semestre) matchStage.semestre = semestre;

        const pipeline = [
            { $match: matchStage },
            { $project: { horaInicio: { $substr: ["$Hour", 0, 2] } } },
            {
                $addFields: {
                    turno: {
                        $switch: {
                            branches: [
                                { case: { $lt: ["$horaInicio", "12"] }, then: "Manhã" },
                                { case: { $lt: ["$horaInicio", "18"] }, then: "Tarde" },
                            ],
                            default: "Noite"
                        }
                    }
                }
            },
            { $group: { _id: "$turno" } },
            { $count: "totalTurnos" }
        ];

        const resultado = await db.collection('horarios').aggregate(pipeline).toArray();
        const totalTurnos = resultado.length > 0 ? resultado[0].totalTurnos : 0;

        res.status(200).json({ valido: true, turnosAtuais: totalTurnos });
    } catch (error) {
        console.error("[VALIDAÇÃO] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao validar a regra.' });
    }
});

app.post('/api/horarios/validar', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const campusId = req.campusId;
    const { semestre, professor, dia, hora, activityIdMovida, sala, activityIdDestino, nomeTurma: nomeTurmaBody } = req.body;

    if (!semestre) return res.status(400).json({ valido: false, message: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const semestreIsValid = await isSemestreValido(db, campusId, semestre);
    if (!semestreIsValid) {
        return res.status(400).json({ valido: false, message: `O semestre '${semestre}' fornecido não é válido.` });
    }

    if (!professor || !dia || !hora || !activityIdMovida) {
        return res.status(400).json({ error: 'Dados insuficientes para validação (professor, dia, hora e aula movimentada são obrigatórios).' });
    }

    try {
        const aulaSendoMovida = await db.collection('horarios').findOne({
            _id: new ObjectId(activityIdMovida),
            campusId
        });

        const nomeTurma = nomeTurmaBody || (aulaSendoMovida ? aulaSendoMovida['Students Sets'] : "");
        const professoresMovida = aulaSendoMovida ? aulaSendoMovida.Teachers : "";
        const nomeDaDisciplinaMovida = aulaSendoMovida ? aulaSendoMovida.Subject : "";

        const nomeTurmaUpper = nomeTurma ? nomeTurma.toUpperCase() : "";
        const nomeDisciplinaUpper = nomeDaDisciplinaMovida ? nomeDaDisciplinaMovida.toUpperCase() : "";

        const ehTurmaDP = nomeTurma && (
            nomeTurmaUpper.includes('DP') ||
            nomeTurmaUpper.includes('AA') ||
            nomeTurmaUpper.includes('DEPENDÊNCIA') ||
            nomeTurmaUpper.includes('DEPENDENCIA') ||
            nomeDisciplinaUpper.includes('CULTURA E CINEMA NACIONAL')
        );

        const idsParaExcluir = [new ObjectId(activityIdMovida)];
        if (activityIdDestino && ObjectId.isValid(activityIdDestino)) {
            idsParaExcluir.push(new ObjectId(activityIdDestino));
        }

        // --- REGRA 1: CONFLITO DE SALA ---
        if (sala && sala !== 'A definir') {
            const queryConflitoSala = {
                campusId,
                'Room': sala,
                'Day': dia,
                'Hour': hora,
                'semestre': semestre,
                '_id': { $nin: idsParaExcluir }
            };

            const aulasNoMesmoLocal = await db.collection('horarios').find(queryConflitoSala).toArray();

            if (aulasNoMesmoLocal.length > 0) {
                let conflitoBloqueante = false;

                for (const aulaExistente of aulasNoMesmoLocal) {
                    const mesmoProfessor = aulaExistente.Teachers === professoresMovida;
                    const permiteSimultaneidade = mesmoProfessor && (
                        ehTurmaDP ||
                        (aulaExistente['Students Sets'] && aulaExistente['Students Sets'].toUpperCase().includes('DP'))
                    );

                    if (!permiteSimultaneidade) {
                        conflitoBloqueante = true;
                        break;
                    }
                }

                if (conflitoBloqueante) {
                    return res.status(200).json({
                        valido: false,
                        message: `Conflito de Sala: O local "${sala}" já está em uso por uma aula de outro professor ou não é uma situação de Dependência (DP).`
                    });
                }
            }
        }

        // --- REGRA 2: INDISPONIBILIDADE E CONFLITO DE PROFESSOR ---
        const professoresDaAula = professor.split('+').map(p => p.trim());

        for (const prof of professoresDaAula) {
            const indisponibilidadeQuery = {
                campusId,
                type: 'ConstraintTeacherNotAvailableTimes',
                active: true,
                semestre,
                'details.Teacher': prof,
                'details.Not_Available_Time': {
                    $elemMatch: { Day: dia, Hour: hora }
                }
            };
            const regraIndisponivel = await db.collection('regras').findOne(indisponibilidadeQuery);

            if (regraIndisponivel) {
                return res.status(200).json({
                    valido: false,
                    message: `O professor ${prof} tem uma restrição de indisponibilidade neste dia e horário (${dia} - ${hora}). Remova a regra de indisponibilidade para efetuar a movimentação.`
                });
            }
        }

        const queryConflitoProfessor = {
            campusId,
            'Teachers': { $in: professoresDaAula },
            'Day': dia,
            'Hour': hora,
            'semestre': semestre,
            '_id': { $nin: idsParaExcluir }
        };

        const aulasConflitantesProfessor = await db.collection('horarios').countDocuments(queryConflitoProfessor);

        if (aulasConflitantesProfessor > 0) {
            if (ehTurmaDP) {
                return res.status(200).json({
                    valido: true,
                    message: `AVISO: Professor ${professor} com conflito, mas permitido por ser DP/AA (${nomeTurma}).`
                });
            }
            return res.status(200).json({
                valido: false,
                message: `Conflito de horário. O professor ${professor} já está alocado em outra disciplina neste mesmo dia e horário.`
            });
        }

        // --- REGRA 3: TRÊS TURNOS ---
        const pipelineTurnos = [
            { $match: { campusId, 'Teachers': professor, 'Day': dia, 'semestre': semestre } },
            {
                $project: {
                    turno: {
                        $switch: {
                            branches: [
                                { case: { $lt: [{ $substr: ["$Hour", 0, 2] }, "12"] }, then: "Manhã" },
                                { case: { $lt: [{ $substr: ["$Hour", 0, 2] }, "18"] }, then: "Tarde" }
                            ],
                            default: "Noite"
                        }
                    }
                }
            },
            { $group: { _id: "$turno" } }
        ];

        const turnosAtuais = await db.collection('horarios').aggregate(pipelineTurnos).toArray();
        const horaNum = parseInt(hora.substring(0, 2), 10);
        const turnoDestino = horaNum < 12 ? "Manhã" : horaNum < 18 ? "Tarde" : "Noite";
        const isNovoTurno = !turnosAtuais.some(t => t._id === turnoDestino);

        if (false && turnosAtuais.length >= 2 && isNovoTurno) {
            return res.status(200).json({
                valido: false,
                message: `O professor ${professor} já possui atividades em ${turnosAtuais.length} turnos neste dia. A alocação no terceiro turno não é permitida.`
            });
        }

        res.status(200).json({ valido: true });
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[VALIDAÇÃO] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao validar a regra.' });
    }
});

/**
 * ROTA PARA CRIAR UMA NOVA AULA (CARD)
 * Unifica os dois formatos de payload (português e campos FET)
 */
app.post('/api/aula', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const {
            semestre,
            turma,
            disciplina,
            professores,
            dia,
            hora,
            sala,
            usuario,
            ...outrosCampos
        } = req.body;

        const studentsSet = turma || outrosCampos['Students Sets'];
        const subject = disciplina || outrosCampos.Subject;
        const teachers = professores || outrosCampos.Teachers;
        const day = dia || outrosCampos.Day || 'A definir';
        const hour = hora || outrosCampos.Hour || 'A definir';
        const room = sala || outrosCampos.Room || 'A definir';

        if (typeof semestre !== 'string' || !semestre.trim()) {
            return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
        }
        if (typeof studentsSet !== 'string' || !studentsSet.trim() ||
            typeof subject !== 'string' || !subject.trim() ||
            typeof teachers !== 'string' || !teachers.trim()) {
            return res.status(400).json({ error: 'Dados insuficientes para criar a aula. Semestre, turma, disciplina e professor são obrigatórios.' });
        }

        const safeOutros = sanitizeDocUpdateFields(outrosCampos);
        const usuarioLogado = typeof usuario === 'string' && usuario.trim() ? usuario.trim() : (req.authUser.email || 'Sistema');
        const semestreLimpo = semestre.trim();

        const novaAula = {
            ...safeOutros,
            'Students Sets': studentsSet.trim(),
            'Subject': subject.trim(),
            'Teachers': teachers.trim(),
            'Day': typeof day === 'string' && day.trim() ? day.trim() : 'A definir',
            'Hour': typeof hour === 'string' && hour.trim() ? hour.trim() : 'A definir',
            'Room': typeof room === 'string' && room.trim() ? room.trim() : 'A definir',
            'semestre': semestreLimpo,
            'campusId': campusId
        };

        const result = await db.collection('horarios').insertOne(novaAula);
        const novosProfessores = await ensureProfessoresCadastrados(db, campusId, semestreLimpo, novaAula['Teachers']);

        if (result.insertedId) {
            const resumoAlteracoes = [`Aula de "${novaAula['Subject']}" para a turma ${novaAula['Students Sets']} foi CRIADA.`];
            if (novosProfessores.length > 0) {
                resumoAlteracoes.push(`Professor(es) cadastrado(s) automaticamente em ${semestreLimpo}: ${novosProfessores.join(', ')}.`);
            }
            const logEntry = {
                timestamp: new Date(),
                usuario: usuarioLogado,
                campusId,
                turma: novaAula['Students Sets'],
                semestre: semestreLimpo,
                resumoAlteracoes,
                estadoAnterior: null,
                estadoNovo: { id: result.insertedId, ...novaAula }
            };
            await db.collection('logs_alteracoes').insertOne(logEntry);
        }

        const aulaInserida = { ...novaAula, id: result.insertedId.toString() };
        delete aulaInserida._id;

        res.status(201).json({
            message: 'Aula criada com sucesso!',
            ...aulaInserida,
            novosProfessores
        });
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/aula] Erro ao criar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor ao criar aula.' });
    }
});

app.post('/api/aula/lote', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const campusId = req.campusId;
    const { semestre, turmas, Subject, Teachers, Day, Hour, Room, usuario } = req.body;

    if (!semestre || typeof semestre !== 'string' || !semestre.trim()) {
        return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    }
    if (!turmas || !Array.isArray(turmas) || turmas.length === 0) {
        return res.status(400).json({ error: 'Uma lista de turmas é obrigatória para a operação em lote.' });
    }
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const semestreLimpo = semestre.trim();
        const teachersLimpo = typeof Teachers === 'string' ? Teachers.trim() : '';
        const usuarioLogado = typeof usuario === 'string' && usuario.trim() ? usuario.trim() : (req.authUser.email || 'Sistema');
        const resultados = [];
        const logs = [];

        const novosProfessores = teachersLimpo
            ? await ensureProfessoresCadastrados(db, campusId, semestreLimpo, teachersLimpo)
            : [];

        for (const turma of turmas) {
            if (typeof turma !== 'string' || !turma.trim()) continue;
            const novaAula = {
                'Students Sets': turma.trim(),
                'Subject': typeof Subject === 'string' ? Subject.trim() : '',
                'Teachers': teachersLimpo,
                'Day': typeof Day === 'string' && Day.trim() ? Day.trim() : 'A definir',
                'Hour': typeof Hour === 'string' && Hour.trim() ? Hour.trim() : 'A definir',
                'Room': typeof Room === 'string' && Room.trim() ? Room.trim() : 'A definir',
                'semestre': semestreLimpo,
                'campusId': campusId
            };

            const result = await db.collection('horarios').insertOne(novaAula);

            if (result.insertedId) {
                const aulaCriada = { ...novaAula, id: result.insertedId.toString() };
                delete aulaCriada._id;
                resultados.push(aulaCriada);

                const resumoAlteracoes = [`Aula de "${novaAula['Subject']}" (Lote) criada.`];
                if (novosProfessores.length > 0 && logs.length === 0) {
                    resumoAlteracoes.push(`Professor(es) cadastrado(s) automaticamente em ${semestreLimpo}: ${novosProfessores.join(', ')}.`);
                }

                logs.push({
                    timestamp: new Date(),
                    usuario: usuarioLogado,
                    campusId,
                    turma: novaAula['Students Sets'],
                    semestre: semestreLimpo,
                    resumoAlteracoes,
                    estadoAnterior: null,
                    estadoNovo: { id: result.insertedId, ...novaAula }
                });
            }
        }

        if (logs.length > 0) {
            await db.collection('logs_alteracoes').insertMany(logs);
        }

        res.status(201).json({
            message: `${resultados.length} aulas criadas com sucesso.`,
            detalhes: resultados,
            novosProfessores
        });
    } catch (error) {
        console.error("[POST /api/aula/lote] Erro:", error);
        res.status(500).json({ error: 'Erro ao processar criação em lote.' });
    }
});

app.delete('/api/aula/:id', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { id } = req.params;
    const campusId = req.campusId;
    const usuarioLogado = req.body?.usuario || req.authUser.email || 'Sistema';

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const aulaParaDeletar = await db.collection('horarios').findOne({
            _id: new ObjectId(id),
            campusId
        });

        if (!aulaParaDeletar) {
            return res.status(404).json({ error: 'Aula não encontrada neste campus para deletar.' });
        }

        const result = await db.collection('horarios').deleteOne({
            _id: new ObjectId(id),
            campusId
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Aula não encontrada durante a deleção.' });
        }

        await db.collection('logs_alteracoes').insertOne({
            timestamp: new Date(),
            usuario: usuarioLogado,
            campusId,
            turma: aulaParaDeletar['Students Sets'] || 'Desconhecida',
            semestre: aulaParaDeletar.semestre || req.query.semestre || req.body?.semestre || '',
            resumoAlteracoes: [
                `Aula de "${aulaParaDeletar.Subject}" (${aulaParaDeletar.Day} ${aulaParaDeletar.Hour}) foi DELETADA.`
            ],
            estadoAnterior: aulaParaDeletar,
            estadoNovo: null
        });

        res.status(200).json({ message: 'Aula removida com sucesso.' });
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[DELETE /api/aula/:id] Erro ao deletar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor ao deletar aula.' });
    }
});

app.get('/api/aulas-nao-alocadas/:turma', requireCampusReadAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { turma } = req.params;
        const { semestre } = req.query;

        const filtro = {
            campusId,
            'Students Sets': turma,
            'Day': 'A definir'
        };
        if (semestre) filtro.semestre = semestre;

        const aulas = await db.collection('horarios').find(filtro).toArray();

        const aulasFormatadas = aulas.map(aula => ({
            ...aula,
            id: aula._id.toString()
        }));

        res.status(200).json(aulasFormatadas);
    } catch (error) {
        console.error("[GET /api/aulas-nao-alocadas] Erro:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

app.get('/api/horarios-geral', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const todosOsHorarios = await db.collection('horarios')
            .find({ campusId, semestre })
            .sort({ 'Students Sets': 1, 'Day': 1, 'Hour': 1 })
            .toArray();

        const horariosFormatados = todosOsHorarios.map(aula => ({
            ...aula,
            id: aula._id.toString(),
            _id: undefined
        }));

        res.status(200).json(horariosFormatados);
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[GET /api/horarios-geral] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao buscar a listagem geral.' });
    }
});

app.put('/api/aula/:id', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    const { semestre, ...dadosAtualizados } = req.body;
    const { id } = req.params;

    if (!semestre || typeof semestre !== 'string' || !semestre.trim()) {
        return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    }
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID da aula inválido.' });

    try {
        const semestreLimpo = semestre.trim();
        const updatePayload = sanitizeDocUpdateFields(dadosAtualizados);

        const stringFields = ['Students Sets', 'Subject', 'Teachers', 'Day', 'Hour', 'Room'];
        for (const field of stringFields) {
            if (field in updatePayload) {
                if (typeof updatePayload[field] !== 'string') {
                    return res.status(400).json({ error: `O campo '${field}' deve ser uma string.` });
                }
                updatePayload[field] = updatePayload[field].trim();
            }
        }

        const professoresAlias = typeof updatePayload.professores === 'string' ? updatePayload.professores : undefined;
        delete updatePayload.professores;

        const estadoAnterior = await db.collection('horarios').findOne({
            _id: new ObjectId(id),
            campusId,
            semestre: semestreLimpo
        });

        if (!estadoAnterior) {
            return res.status(404).json({ error: 'Aula não encontrada para atualização neste campus e semestre.' });
        }

        const resultado = Object.keys(updatePayload).length > 0
            ? await db.collection('horarios').updateOne(
                { _id: new ObjectId(id), campusId, semestre: semestreLimpo },
                { $set: updatePayload }
            )
            : { modifiedCount: 0 };

        const professoresParaGarantir = updatePayload.Teachers ?? professoresAlias ?? estadoAnterior.Teachers;
        const novosProfessores = await ensureProfessoresCadastrados(
            db,
            campusId,
            semestreLimpo,
            professoresParaGarantir
        );

        if (resultado.modifiedCount > 0 || novosProfessores.length > 0) {
            const estadoNovo = { ...estadoAnterior, ...updatePayload };
            const resumoAlteracoes = gerarResumoDetalhado(estadoAnterior, updatePayload);
            if (novosProfessores.length > 0) {
                resumoAlteracoes.push(
                    `Professor(es) cadastrado(s) automaticamente em ${semestreLimpo}: ${novosProfessores.join(', ')}.`
                );
            }
            await db.collection('logs_alteracoes').insertOne({
                timestamp: new Date(),
                usuario: req.authUser.email || 'Administrador (Listagem)',
                campusId,
                turma: estadoNovo['Students Sets'],
                semestre: semestreLimpo,
                resumoAlteracoes,
                estadoAnterior,
                estadoNovo
            });
        }

        res.status(200).json({ message: 'Aula atualizada com sucesso.', novosProfessores });
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[PUT /api/aula/:id] Erro ao atualizar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

app.get('/api/professores', requireCampusReadAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const professores = await db.collection('professores').distinct('Teacher', { campusId, semestre });
        res.status(200).json(professores.sort());
    } catch (error) {
        console.error("[GET /api/professores] Erro:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

app.get('/api/horarios/professor/:nome', requireCampusReadAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const nomeProfessor = decodeURIComponent(req.params.nome).trim();
        const escapedNome = escapeRegex(nomeProfessor);

        const pipeline = [
            { $match: { campusId, 'Teachers': { $regex: escapedNome, $options: 'i' }, semestre: String(semestre) } },
            {
                $lookup: {
                    from: 'atividades',
                    let: { subject: '$Subject', student_set: '$Students Sets' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$Subject', '$$subject'] },
                                        { $eq: ['$Students Sets', '$$student_set'] },
                                        campusId === ASSIS_CAMPUS_ID
                                            ? { $or: [{ $eq: ['$campusId', campusId] }, { $eq: [{ $ifNull: ['$campusId', null] }, null] }] }
                                            : { $eq: ['$campusId', campusId] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'detalhesAtividade'
                }
            },
            { $unwind: { path: '$detalhesAtividade', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    id: { $toString: '$_id' },
                    turma: '$Students Sets',
                    disciplina: '$Subject',
                    professores: '$Teachers',
                    dia: '$Day',
                    hora: '$Hour',
                    sala: '$Room',
                    semestre,
                    duracao: '$detalhesAtividade.Total Duration',
                    _id: 0
                }
            }
        ];

        const horarioCompleto = await db.collection('horarios').aggregate(pipeline).toArray();

        if (horarioCompleto.length === 0) {
            return res.status(404).json({ message: `Nenhum horário encontrado para o professor '${nomeProfessor}'.` });
        }

        res.status(200).json(horarioCompleto);
    } catch (error) {
        console.error("[GET /api/horarios/professor/:nome] Erro:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

// =========================================================================
// GESTÃO CADASTRAL E IMPORTAÇÃO DE DOCENTES (CSV / MONGODB)
// =========================================================================

app.post(
    '/api/docentes/importar-csv',
    requireIfprAuth,
    requireCampusAccess,
    requireCampusAdmin,
    upload.single('csvFile'),
    async (req, res) => {
        if (!db) return res.status(503).json({ error: 'Serviço de banco de dados indisponível.' });
        try {
            const campusId = req.campusId;
            let csvText = '';

            if (req.file && req.file.buffer) {
                const lowerName = (req.file.originalname || '').toLowerCase();
                const isCsvExt = lowerName.endsWith('.csv') || lowerName.endsWith('.txt');
                const isTextMime = !req.file.mimetype || req.file.mimetype.includes('csv') || req.file.mimetype.startsWith('text/');
                if (!isCsvExt && !isTextMime) {
                    return res.status(400).json({ error: 'Formato inválido. Envie um arquivo .csv.' });
                }
                csvText = req.file.buffer.toString('utf-8');
            } else if (req.body && (typeof req.body.csv === 'string' || typeof req.body.csvData === 'string')) {
                csvText = req.body.csv || req.body.csvData;
            }

            let docentes = [];
            if (Array.isArray(req.body?.docentes)) {
                docentes = req.body.docentes
                    .filter(d => d && typeof d === 'object' && typeof d.nome === 'string' && d.nome.trim())
                    .slice(0, 1000)
                    .map(d => ({
                        nome: d.nome.trim().slice(0, 200),
                        Teacher: d.nome.trim().slice(0, 200),
                        siape: String(d.siape || '').trim().slice(0, 32),
                        email: String(d.email || '').trim().toLowerCase().slice(0, 200),
                        area: String(d.area || '').trim().slice(0, 120),
                        macroarea: String(d.macroarea || '').trim().slice(0, 120),
                        regime: String(d.regime || '').trim().slice(0, 32),
                        situacao: String(d.situacao || '').trim().slice(0, 60),
                        funcao: String(d.funcao || 'Nenhuma').trim().slice(0, 160),
                        limiteMinimo: Number.isFinite(Number(d.limiteMinimo)) ? Math.max(0, Number(d.limiteMinimo)) : 0,
                        limiteMaximo: Number.isFinite(Number(d.limiteMaximo)) ? Math.max(0, Number(d.limiteMaximo)) : 0,
                        metaCH: Number.isFinite(Number(d.metaCH)) ? Math.max(0, Number(d.metaCH)) : 0,
                        campus: String(d.campus || req.campus?.nome || campusId).trim().slice(0, 100),
                        campusId,
                        updatedAt: new Date()
                    }));
            } else if (csvText) {
                docentes = parseDocentesCsv(csvText, campusId);
            }

            if (docentes.length === 0) {
                return res.status(400).json({
                    error: 'Nenhum registro de docente válido foi extraído. Envie um arquivo CSV (campo: csvFile) ou JSON com campo csv ou docentes.'
                });
            }

            let totalUpserted = 0;
            for (const doc of docentes) {
                const filter = doc.siape
                    ? { campusId, siape: doc.siape }
                    : { campusId, nome: doc.nome };
                await db.collection('docentes_info').updateOne(filter, { $set: doc }, { upsert: true });
                totalUpserted++;
            }

            await db.collection('logs_alteracoes').insertOne({
                timestamp: new Date(),
                usuario: req.authUser.email,
                campusId,
                semestre: 'Sistema',
                turma: 'Docentes',
                resumoAlteracoes: [`Importação CSV concluída: ${totalUpserted} docentes atualizados.`]
            });

            res.status(200).json({
                success: true,
                message: `${totalUpserted} docentes importados/atualizados com sucesso no banco de dados.`,
                total: totalUpserted,
                campusId
            });
        } catch (error) {
            console.error('[POST /api/docentes/importar-csv] Erro:', error);
            res.status(500).json({ error: 'Erro interno ao importar CSV de docentes.' });
        }
    }
);

app.get('/api/docentes/info', requireCampusReadAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const campusId = req.campusId;
        const isAssis = campusId === ASSIS_CAMPUS_ID;
        const isAuthenticated = Boolean(req.authUser);

        const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        const area = typeof req.query.area === 'string' ? req.query.area.trim() : '';

        const conditions = [
            isAssis
                ? { $or: [{ campusId: ASSIS_CAMPUS_ID }, { campusId: { $exists: false } }] }
                : { campusId }
        ];

        if (q) {
            conditions.push({ nome: { $regex: escapeRegex(q), $options: 'i' } });
        }
        if (area) {
            conditions.push({ area: { $regex: escapeRegex(area), $options: 'i' } });
        }

        const query = conditions.length === 1 ? conditions[0] : { $and: conditions };

        const projection = isAuthenticated
            ? undefined
            : {
                _id: 0,
                nome: 1,
                area: 1,
                macroarea: 1,
                funcao: 1,
                email: 1,
                campus: 1,
                campusId: 1
            };

        const cursor = db.collection('docentes_info').find(query, projection ? { projection } : {});
        const docentes = await cursor.sort({ nome: 1 }).toArray();

        res.status(200).json({
            campusId,
            total: docentes.length,
            docentes
        });
    } catch (error) {
        console.error('[GET /api/docentes/info] Erro:', error);
        res.status(500).json({ error: 'Erro ao buscar dados cadastrais dos docentes.' });
    }
});

app.get('/api/docentes/mdx/:nome', requireCampusReadAccess, async (req, res) => {
    const rawSemestre = req.query.semestre;
    const semestre = typeof rawSemestre === 'string' ? rawSemestre.trim() : '';
    const campusId = req.campusId;
    const isAssis = campusId === ASSIS_CAMPUS_ID;
    const isAuthenticated = Boolean(req.authUser);

    if (!semestre) return res.status(400).json({ error: 'Parâmetro semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const nomeProfessor = decodeURIComponent(req.params.nome).trim();
        const escapedNome = escapeRegex(nomeProfessor);

        const scopeFilter = isAssis
            ? { $or: [{ campusId: ASSIS_CAMPUS_ID }, { campusId: { $exists: false } }] }
            : { campusId };

        const horarioFilter = {
            $and: [
                { semestre },
                { 'Teachers': { $regex: escapedNome, $options: 'i' } },
                scopeFilter
            ]
        };

        const aulasDoProfessor = await db.collection('horarios').find(horarioFilter).sort({ Subject: 1, Hour: 1 }).toArray();

        const infoFilter = {
            $and: [
                { nome: { $regex: escapedNome, $options: 'i' } },
                scopeFilter
            ]
        };

        let docenteInfoRaw = await db.collection('docentes_info').findOne(infoFilter);
        if (!docenteInfoRaw) {
            const norm = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
            const targetKey = norm(nomeProfessor);
            const allCampusDocs = await db.collection('docentes_info').find(scopeFilter).toArray();
            docenteInfoRaw = allCampusDocs.find(d => norm(d.nome || d.Teacher) === targetKey) || null;
        }
        const docenteInfoPublic = docenteInfoRaw
            ? {
                nome: docenteInfoRaw.nome,
                area: docenteInfoRaw.area,
                macroarea: docenteInfoRaw.macroarea,
                funcao: docenteInfoRaw.funcao,
                email: docenteInfoRaw.email,
                campus: docenteInfoRaw.campus,
                campusId: docenteInfoRaw.campusId
            }
            : null;

        const mdx = gerarDocenteMdx(nomeProfessor, aulasDoProfessor, docenteInfoRaw);
        const fileName = `${slugifyName(nomeProfessor)}.mdx`;

        if (req.query.format === 'raw') {
            res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
            return res.send(mdx);
        }

        res.status(200).json({
            teacherName: nomeProfessor,
            fileName,
            aulasEncontradas: aulasDoProfessor.length,
            docenteInfo: isAuthenticated ? docenteInfoRaw : docenteInfoPublic,
            mdx
        });
    } catch (error) {
        console.error('[GET /api/docentes/mdx/:nome] Erro:', error);
        res.status(500).json({ error: 'Erro ao gerar MDX do docente.' });
    }
});

// =========================================================================
// GERAÇÃO DE ARQUIVOS MDX
// =========================================================================

async function handleGerarMdxMemoria(req, res) {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const semestre = String(req.params.semestre || '').trim();
    const campusId = req.campusId;
    if (!semestre || semestre.includes('..') || semestre.includes('/')) {
        return res.status(400).json({ error: 'Parâmetro de semestre inválido ou ausente.' });
    }

    const versaoParam = (req.body?.versao || req.body?.subpasta || req.query.versao || req.query.subpasta || req.campus?.subpastaVersao || '').toString();
    const subfolder = sanitizeVersionFolder(versaoParam);

    try {
        const safeSem = semestre.replace(/[^a-zA-Z0-9._-]/g, '_');
        const zipFileName = `horarios_mdx_${campusId}_${safeSem}_${new Date().toISOString().split('T')[0]}.zip`;
        res.attachment(zipFileName);
        res.setHeader('Content-Type', 'application/zip');

        const archive = archiver('zip', { zlib: { level: 9 } });
        archive.on('end', () => res.end());
        archive.on('error', (err) => { throw err; });
        archive.pipe(res);

        const [turmasFiles, salasFiles, docentesFiles] = await Promise.all([
            gerarMdxTurmas(db, semestre, campusId),
            gerarMdxSalas(db, semestre, campusId),
            gerarMdxDocentes(db, semestre, campusId, { subfolder })
        ]);

        const normalizePath = (p) => {
            const posixPath = String(p || '').replace(/\\/g, '/').replace(/^\/+/, '');
            if (!subfolder || posixPath.startsWith(subfolder + '/')) return posixPath;
            return path.posix.join(subfolder, posixPath);
        };

        const allFiles = [
            ...turmasFiles.map(f => ({ ...f, path: normalizePath(f.path) })),
            ...salasFiles.map(f => ({ ...f, path: normalizePath(f.path) })),
            ...docentesFiles
        ];
        for (const file of allFiles) {
            archive.append(file.content, { name: file.path });
        }

        await archive.finalize();
    } catch (error) {
        console.error("[gerar-mdx-memoria] Erro:", error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Falha ao gerar o arquivo ZIP.' });
        }
    }
}

app.post('/api/gerar-mdx-memoria/:semestre', requireIfprAuth, requireCampusAccess, handleGerarMdxMemoria);
app.get('/api/gerar-mdx-memoria/:semestre', requireIfprAuth, requireCampusAccess, handleGerarMdxMemoria);

app.post('/api/gerar-mdx', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    const scriptsDir = path.join(__dirname, 'scripts');
    if (!fs.existsSync(scriptsDir)) {
        return res.status(501).json({
            error: 'Scripts legados em disco não estão disponíveis neste ambiente. Utilize POST /api/gerar-mdx-memoria/:semestre.'
        });
    }

    const scriptTurmas = 'node scripts/gerador_class_mdx_from_mongo.js';
    const scriptSalas = 'node scripts/gerador_room_mdx_from_mongo.js';
    const scriptDocentes = 'node scripts/gerador_teacher_mdx_from_mongo.js';

    try {
        res.status(202).json({ message: "Processo de geração MDX iniciado." });

        const { stdout: outTurmas, stderr: errTurmas } = await execPromise(scriptTurmas, { cwd: scriptsDir });
        if (errTurmas) throw new Error(`Erro ao gerar MDX de turmas: ${errTurmas}`);
        console.log(outTurmas);

        const { stdout: outSalas, stderr: errSalas } = await execPromise(scriptSalas, { cwd: scriptsDir });
        if (errSalas) throw new Error(`Erro ao gerar MDX de salas: ${errSalas}`);
        console.log(outSalas);

        const { stdout: outDocentes, stderr: errDocentes } = await execPromise(scriptDocentes, { cwd: scriptsDir });
        if (errDocentes) throw new Error(`Erro ao gerar MDX de docentes: ${errDocentes}`);
        console.log(outDocentes);
    } catch (error) {
        console.error("[POST /api/gerar-mdx] Erro:", error);
    }
});

// =========================================================================
// REGRAS
// =========================================================================

app.get('/api/regras', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.query;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const pipeline = [
            { $match: { campusId, semestre } },
            {
                $unwind: {
                    path: "$details.Activity_Id",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'atividades_fet',
                    let: { actId: '$details.Activity_Id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$activityId', '$$actId'] },
                                        { $eq: ['$campusId', campusId] },
                                        { $eq: ['$semestre', semestre] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'activityDetails'
                }
            },
            {
                $group: {
                    _id: "$_id",
                    type: { $first: "$type" },
                    targetGroup: { $first: "$targetGroup" },
                    weight: { $first: "$weight" },
                    active: { $first: "$active" },
                    details: { $first: "$details" },
                    semestre: { $first: "$semestre" },
                    campusId: { $first: "$campusId" },
                    activityDetails: { $push: { $first: "$activityDetails" } }
                }
            },
            { $sort: { targetGroup: 1, type: 1 } }
        ];

        const regras = await db.collection('regras').aggregate(pipeline).toArray();
        res.status(200).json(regras);
    } catch (error) {
        console.error("[GET /api/regras] Erro:", error);
        res.status(500).json({ error: 'Erro ao buscar regras.' });
    }
});

app.post('/api/regras', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const campusId = req.campusId;
    const { semestre, ...novaRegra } = req.body;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        if (!novaRegra.type || !novaRegra.targetGroup) {
            return res.status(400).json({ error: 'Tipo e grupo alvo são obrigatórios.' });
        }
        novaRegra.semestre = semestre;
        novaRegra.campusId = campusId;

        const result = await db.collection('regras').insertOne(novaRegra);
        res.status(201).json({ message: 'Regra criada com sucesso', insertedId: result.insertedId });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar regra.' });
    }
});

app.put('/api/regras/:id', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID inválido.' });

        const dadosUpdate = { ...req.body };
        delete dadosUpdate._id;
        delete dadosUpdate.campusId;

        if (dadosUpdate.type === 'ConstraintTeacherNotAvailableTimes' || dadosUpdate.type === 'ConstraintStudentsSetNotAvailableTimes') {
            if (dadosUpdate.details && Array.isArray(dadosUpdate.details.Not_Available_Time)) {
                dadosUpdate.details.Number_of_Not_Available_Times = dadosUpdate.details.Not_Available_Time.length.toString();
            }
        }

        const result = await db.collection('regras').updateOne(
            { _id: new ObjectId(id), campusId },
            { $set: dadosUpdate }
        );

        if (result.matchedCount === 0) return res.status(404).json({ error: 'Regra não encontrada neste campus.' });
        res.status(200).json({ message: 'Regra atualizada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar regra.' });
    }
});

app.delete('/api/regras/:id', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID inválido.' });

        const result = await db.collection('regras').deleteOne({ _id: new ObjectId(id), campusId });

        if (result.deletedCount === 0) return res.status(404).json({ error: 'Regra não encontrada neste campus.' });
        res.status(200).json({ message: 'Regra deletada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar regra.' });
    }
});

app.patch('/api/regras/lote', requireIfprAuth, requireCampusAccess, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { type, action, payload, semestre } = req.body;

        if (!type || !action || !payload) {
            return res.status(400).json({ error: 'Dados insuficientes: type, action e payload são obrigatórios.' });
        }

        const filter = { campusId, type };
        if (semestre) filter.semestre = semestre;

        let updateDoc = {};

        switch (action) {
            case 'updateDetails':
                updateDoc = { $set: {} };
                for (const key in payload) {
                    updateDoc.$set[`details.${key}`] = payload[key];
                }
                break;

            case 'updateStatus':
                if (typeof payload.active !== 'boolean') {
                    return res.status(400).json({ error: "Payload para 'updateStatus' deve conter um campo 'active' booleano." });
                }
                updateDoc = { $set: { active: payload.active } };
                break;

            default:
                return res.status(400).json({ error: `Ação '${action}' desconhecida.` });
        }

        const result = await db.collection('regras').updateMany(filter, updateDoc);

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: `Nenhuma regra do tipo '${type}' foi encontrada.` });
        }

        res.status(200).json({
            message: `Ação em lote concluída com sucesso.`,
            documentosEncontrados: result.matchedCount,
            documentosModificados: result.modifiedCount
        });
    } catch (error) {
        console.error("[PATCH /api/regras/lote] Erro:", error);
        res.status(500).json({ error: 'Erro ao executar a ação em lote.' });
    }
});

// =========================================================================
// ESTATÍSTICAS E USUÁRIOS DO CAMPUS
// =========================================================================

app.get('/api/estatisticas/:semestre', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.params;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const colecoesParaContar = [
            'horarios',
            'regras',
            'professores',
            'turmas',
            'disciplinas',
            'salas',
            'logs_alteracoes',
            'atividades_fet'
        ];

        const contagensPromises = colecoesParaContar.map(nomeColecao =>
            db.collection(nomeColecao).countDocuments({ campusId, semestre })
        );

        const resultados = await Promise.all(contagensPromises);

        const estatisticas = {};
        colecoesParaContar.forEach((nomeColecao, index) => {
            estatisticas[nomeColecao] = resultados[index];
        });

        res.status(200).json(estatisticas);
    } catch (error) {
        console.error("[GET /api/estatisticas/:semestre] Erro:", error);
        res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
    }
});

app.get('/api/usuarios', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const users = await db.collection('users').find(
            { campusId },
            { projection: { password: 0 } }
        ).toArray();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar usuários.' });
    }
});

app.post('/api/usuarios', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { username, password, role, cursosGerenciados, email } = req.body;
        if (!username || !role) {
            return res.status(400).json({ error: 'Usuário e perfil são obrigatórios.' });
        }

        let hashedPassword = null;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        const newUser = {
            username,
            email: email ? email.toLowerCase().trim() : undefined,
            password: hashedPassword,
            role,
            campusId,
            cursosGerenciados: role === 'coordenador' ? cursosGerenciados || [] : [],
            createdAt: new Date()
        };

        const result = await db.collection('users').insertOne(newUser);

        // Se foi fornecido e-mail institucional, vincula também na lista de membros do campus
        if (newUser.email) {
            await db.collection('campi').updateOne(
                { slug: campusId },
                {
                    $push: {
                        membros: {
                            email: newUser.email,
                            role: role === 'admin' ? 'admin_campus' : role,
                            cursosGerenciados: newUser.cursosGerenciados
                        }
                    }
                }
            );
        }

        res.status(201).json({ message: 'Usuário criado com sucesso', insertedId: result.insertedId });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar usuário.' });
    }
});

app.put('/api/usuarios/:id', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID de usuário inválido.' });

        const { username, password, role, cursosGerenciados } = req.body;

        const updateFields = {
            username,
            role,
            cursosGerenciados: role === 'coordenador' ? cursosGerenciados || [] : []
        };

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateFields.password = await bcrypt.hash(password, salt);
        }

        const result = await db.collection('users').updateOne(
            { _id: new ObjectId(id), campusId },
            { $set: updateFields }
        );

        if (result.matchedCount === 0) return res.status(404).json({ error: 'Usuário não encontrado neste campus.' });
        res.status(200).json({ message: 'Usuário atualizado com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar usuário.' });
    }
});

app.delete('/api/usuarios/:id', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;

    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID de usuário inválido.' });

        const result = await db.collection('users').deleteOne({ _id: new ObjectId(id), campusId });

        if (result.deletedCount === 0) return res.status(404).json({ error: 'Usuário não encontrado neste campus.' });
        res.status(200).json({ message: 'Usuário deletado com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar usuário.' });
    }
});

// =========================================================================
// MONITORAMENTO DE ACESSOS E USUÁRIOS LOGADOS (/api/acessos)
// =========================================================================

function parseDispositivo(userAgentRaw = '', dispositivoInformado = '') {
    if (dispositivoInformado && typeof dispositivoInformado === 'string' && dispositivoInformado.trim()) {
        return {
            dispositivo: dispositivoInformado.trim().slice(0, 120),
            navegador: '',
            sistemaOperacional: ''
        };
    }

    const ua = String(userAgentRaw || '');
    let navegador = 'Navegador desconhecido';
    if (/Edg\//i.test(ua)) navegador = 'Edge';
    else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) navegador = 'Opera';
    else if (/Firefox\//i.test(ua)) navegador = 'Firefox';
    else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) navegador = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) navegador = 'Safari';
    else if (/curl/i.test(ua)) navegador = 'curl';

    let sistemaOperacional = 'SO desconhecido';
    if (/Windows/i.test(ua)) sistemaOperacional = 'Windows';
    else if (/Android/i.test(ua)) sistemaOperacional = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) sistemaOperacional = 'iOS';
    else if (/Mac OS X|Macintosh/i.test(ua)) sistemaOperacional = 'macOS';
    else if (/Linux/i.test(ua)) sistemaOperacional = 'Linux';

    return {
        dispositivo: `${navegador} · ${sistemaOperacional}`,
        navegador,
        sistemaOperacional
    };
}

function getClientIp(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
        return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || '';
}

function mapPerfilLabel(role) {
    if (role === 'admin_campus' || role === 'admin') return 'Administrador';
    if (role === 'coordenador') return 'Coordenador';
    return 'Usuário autorizado';
}

app.post('/api/acessos', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const body = req.body || {};
        const tipoRaw = String(body.tipo || body.evento || body.action || 'login').trim().toLowerCase();
        const isBlockedFlag = Boolean(
            body.bloqueado === true ||
            ['bloqueado', 'blocked', 'negado', 'tentativa_bloqueada'].includes(tipoRaw)
        );
        const isHeartbeat = ['heartbeat', 'ping', 'ativo'].includes(tipoRaw);
        const isLogout = ['logout', 'sair', 'desconectado'].includes(tipoRaw);

        // Autenticação via Bearer Token (obrigatória para acessos autorizados; opcional para registro de tentativa bloqueada após signOut)
        const authHeader = req.headers.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

        let tokenUser = null;
        if (token) {
            try {
                const decoded = await verifyTokenPayload(token);
                tokenUser = {
                    uid: decoded.uid || null,
                    email: String(decoded.email || '').trim().toLowerCase(),
                    name: decoded.name || '',
                    picture: decoded.picture || null,
                    emailVerified: decoded.email_verified !== false
                };
            } catch (err) {
                if (!isBlockedFlag) {
                    return res.status(401).json({ error: 'Token inválido ou expirado.' });
                }
            }
        } else if (!isBlockedFlag) {
            return res.status(401).json({ error: 'Token de autenticação obrigatório para registrar acesso.' });
        }

        const email = (tokenUser?.email || String(body.email || '')).trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: 'E-mail válido é obrigatório.' });
        }

        const nome = String(tokenUser?.name || body.nome || body.name || email.split('@')[0]).trim().slice(0, 150);
        const fotoUrl = sanitizeHttpUrl(tokenUser?.picture) || sanitizeHttpUrl(body.fotoUrl) || null;

        // Identificação e validação do campus
        const rawCampusId = (req.headers['x-campus-id'] || req.query.campusId || body.campusId || '').toString().trim().toLowerCase();
        let campus = null;

        if (rawCampusId) {
            if (!/^[a-z0-9-]+$/.test(rawCampusId)) {
                return res.status(400).json({ error: 'Identificador de campus inválido.' });
            }
            campus = await db.collection('campi').findOne({ slug: rawCampusId });
        } else if (email === ASSIS_EXCLUSIVE_EMAIL) {
            campus = await db.collection('campi').findOne({ slug: ASSIS_CAMPUS_ID });
        } else {
            campus = await db.collection('campi').findOne({
                $or: [{ criadoPorEmail: email }, { 'membros.email': email }]
            });
        }

        const campusId = campus?.slug || rawCampusId || ASSIS_CAMPUS_ID;
        const campusNome = campus?.nome || String(body.campusNome || campusId);

        // Verifica autorização real no servidor para evitar escalação de privilégio
        const isIfprEmail = email.endsWith('@ifpr.edu.br') && (tokenUser ? tokenUser.emailVerified : true);
        const memberInfo = campus ? getCampusMemberInfo(campus, email) : { role: null, cursosGerenciados: [] };
        const userDoc = await db.collection('users').findOne({ campusId, email });

        const serverRole = memberInfo.role || userDoc?.role || null;
        const blockedByLock =
            campusId === ASSIS_CAMPUS_ID &&
            process.env.LOCK_ASSIS === 'true' &&
            email !== ASSIS_EXCLUSIVE_EMAIL;

        const efetivamenteBloqueado = isBlockedFlag || !isIfprEmail || blockedByLock;
        const perfil = efetivamenteBloqueado
            ? 'Bloqueado'
            : mapPerfilLabel(serverRole);

        const userAgent = String(req.headers['user-agent'] || body.userAgent || '').slice(0, 400);
        const { dispositivo, navegador, sistemaOperacional } = parseDispositivo(userAgent, body.dispositivo);
        const ip = getClientIp(req);
        const agora = new Date();

        const situacao = efetivamenteBloqueado
            ? 'Bloqueado'
            : isLogout
                ? 'Desconectado'
                : 'Conectado agora';

        const tipoEvento = efetivamenteBloqueado
            ? 'bloqueado'
            : isLogout
                ? 'logout'
                : isHeartbeat
                    ? 'heartbeat'
                    : (tipoRaw === 'retomada' || tipoRaw === 'sessao')
                        ? tipoRaw
                        : 'login';

        let motivo = null;
        if (efetivamenteBloqueado) {
            motivo = String(
                body.motivo ||
                (!isIfprEmail ? 'Domínio não institucional' : 'Conta fora da lista autorizada')
            ).slice(0, 200);
        }

        let historicoDoc = null;
        if (!isHeartbeat) {
            historicoDoc = {
                campusId,
                campusNome,
                email,
                nome,
                fotoUrl,
                perfil,
                role: serverRole || (efetivamenteBloqueado ? 'blocked' : 'user'),
                tipo: tipoEvento,
                bloqueado: efetivamenteBloqueado,
                motivo,
                situacao,
                dispositivo,
                navegador,
                sistemaOperacional,
                userAgent,
                ip,
                timestamp: agora,
                createdAt: agora
            };
            await db.collection('acessos_historico').insertOne(historicoDoc);
        }

        if (!efetivamenteBloqueado) {
            const updatePayload = {
                $set: {
                    campusId,
                    campusNome,
                    email,
                    nome,
                    fotoUrl,
                    perfil,
                    role: serverRole || 'user',
                    ultimaSituacao: situacao,
                    ultimoAcesso: agora,
                    ultimoDispositivo: dispositivo,
                    ultimoNavegador: navegador,
                    ultimoSistemaOperacional: sistemaOperacional,
                    ultimoUserAgent: userAgent,
                    ultimoIp: ip,
                    updatedAt: agora
                },
                $setOnInsert: {
                    primeiroAcesso: agora,
                    createdAt: agora
                }
            };

            if (!isHeartbeat && !isLogout) {
                updatePayload.$inc = { totalAcessos: 1 };
            } else {
                updatePayload.$setOnInsert.totalAcessos = 1;
            }

            await db.collection('acessos_usuarios').updateOne(
                { campusId, email },
                updatePayload,
                { upsert: true }
            );
        }

        const usuarioAtualizado = !efetivamenteBloqueado
            ? await db.collection('acessos_usuarios').findOne({ campusId, email })
            : null;

        return res.status(201).json({
            message: efetivamenteBloqueado
                ? 'Tentativa de acesso bloqueada registrada.'
                : 'Acesso registrado com sucesso.',
            acesso: historicoDoc,
            usuario: usuarioAtualizado
        });
    } catch (error) {
        console.error('[POST /api/acessos] Erro:', error);
        return res.status(500).json({ error: 'Erro ao registrar acesso.' });
    }
});

app.get('/api/acessos', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const campusId = req.campusId;
    const campusNome = req.campus?.nome || campusId;
    const busca = String(req.query.busca || req.query.q || '').trim().toLowerCase();
    const limitParam = parseInt(String(req.query.limit || '200'), 10);
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 1000) : 200;

    try {
        const [usuariosRegistrados, historicoBruto, usersDocs] = await Promise.all([
            db.collection('acessos_usuarios').find({ campusId }).toArray(),
            db.collection('acessos_historico').find({ campusId }).sort({ timestamp: -1 }).limit(limit).toArray(),
            db.collection('users').find({ campusId }, { projection: { password: 0 } }).toArray()
        ]);

        // Mapa consolidado de contas autorizadas (campus.criadoPorEmail + campus.membros + users + acessos_usuarios)
        const usuariosMap = new Map();

        const ensureAuthorizedAccount = (emailRaw, role, nomeDefault = null) => {
            const email = String(emailRaw || '').trim().toLowerCase();
            if (!email) return;
            if (!usuariosMap.has(email)) {
                usuariosMap.set(email, {
                    email,
                    nome: nomeDefault || email,
                    fotoUrl: null,
                    perfil: mapPerfilLabel(role),
                    role: role || 'user',
                    campusId,
                    campusNome: 'Aguardando vínculo/login',
                    situacao: 'Aguardando 1º login',
                    conectadoAgora: false,
                    totalAcessos: 0,
                    primeiroAcesso: null,
                    ultimoAcesso: null,
                    dispositivo: '—',
                    userAgent: null,
                    ip: null,
                    autorizado: true
                });
            }
        };

        if (req.campus?.criadoPorEmail) {
            ensureAuthorizedAccount(req.campus.criadoPorEmail, 'admin_campus');
        }
        if (campusId === ASSIS_CAMPUS_ID) {
            ensureAuthorizedAccount(ASSIS_EXCLUSIVE_EMAIL, 'admin_campus');
        }
        for (const membro of (req.campus?.membros || [])) {
            ensureAuthorizedAccount(membro.email, membro.role || 'coordenador');
        }
        for (const u of usersDocs) {
            if (u.email) {
                ensureAuthorizedAccount(u.email, u.role || 'user', u.username || u.email);
            }
        }

        const JANELA_ONLINE_MS = 30 * 60 * 1000; // 30 minutos
        const agoraMs = Date.now();

        for (const reg of usuariosRegistrados) {
            const email = String(reg.email || '').trim().toLowerCase();
            if (!email) continue;
            const existente = usuariosMap.get(email);
            const ultimoAcessoMs = reg.ultimoAcesso ? new Date(reg.ultimoAcesso).getTime() : 0;
            const onlineRecente = reg.ultimaSituacao !== 'Desconectado' && (agoraMs - ultimoAcessoMs) <= JANELA_ONLINE_MS;

            const memberRole = req.campus ? getCampusMemberInfo(req.campus, email).role : null;
            const resolvedRole = memberRole || reg.role || existente?.role || 'user';

            usuariosMap.set(email, {
                email,
                nome: reg.nome || existente?.nome || email,
                fotoUrl: reg.fotoUrl || existente?.fotoUrl || null,
                perfil: mapPerfilLabel(resolvedRole),
                role: resolvedRole,
                campusId,
                campusNome: reg.campusNome || campusNome,
                situacao: onlineRecente ? 'Conectado agora' : (reg.ultimaSituacao === 'Desconectado' ? 'Desconectado' : 'Offline'),
                conectadoAgora: onlineRecente,
                totalAcessos: Number(reg.totalAcessos) || 0,
                primeiroAcesso: reg.primeiroAcesso || null,
                ultimoAcesso: reg.ultimoAcesso || null,
                dispositivo: reg.ultimoDispositivo || '—',
                userAgent: reg.ultimoUserAgent || null,
                ip: reg.ultimoIp || null,
                autorizado: Boolean(existente || memberRole)
            });
        }

        let usuarios = Array.from(usuariosMap.values()).sort((a, b) => {
            const timeA = a.ultimoAcesso ? new Date(a.ultimoAcesso).getTime() : 0;
            const timeB = b.ultimoAcesso ? new Date(b.ultimoAcesso).getTime() : 0;
            return timeB - timeA;
        });

        let historico = historicoBruto.map(item => ({
            id: item._id ? String(item._id) : undefined,
            campusId: item.campusId,
            campusNome: item.campusNome || campusNome,
            email: item.email,
            nome: item.nome || item.email,
            fotoUrl: item.fotoUrl || null,
            perfil: item.perfil || 'Usuário autorizado',
            role: item.role || 'user',
            tipo: item.tipo || 'login',
            bloqueado: Boolean(item.bloqueado),
            motivo: item.motivo || null,
            situacao: item.situacao || (item.bloqueado ? 'Bloqueado' : 'Conectado agora'),
            dispositivo: item.dispositivo || '—',
            navegador: item.navegador || '',
            sistemaOperacional: item.sistemaOperacional || '',
            userAgent: item.userAgent || '',
            ip: item.ip || '',
            timestamp: item.timestamp || item.createdAt
        }));

        if (busca) {
            usuarios = usuarios.filter(u =>
                (u.nome || '').toLowerCase().includes(busca) ||
                (u.email || '').toLowerCase().includes(busca) ||
                (u.campusNome || '').toLowerCase().includes(busca) ||
                (u.dispositivo || '').toLowerCase().includes(busca)
            );
            historico = historico.filter(h =>
                (h.nome || '').toLowerCase().includes(busca) ||
                (h.email || '').toLowerCase().includes(busca) ||
                (h.campusNome || '').toLowerCase().includes(busca) ||
                (h.dispositivo || '').toLowerCase().includes(busca)
            );
        }

        const totalAcessosAutorizados = await db.collection('acessos_historico').countDocuments({
            campusId,
            bloqueado: { $ne: true },
            tipo: { $in: ['login', 'retomada', 'sessao'] }
        });
        const tentativasBloqueadas = await db.collection('acessos_historico').countDocuments({
            campusId,
            bloqueado: true
        });

        const usuariosQueLogaram = Array.from(usuariosMap.values()).filter(u => u.totalAcessos > 0).length;
        const contasAutorizadas = Array.from(usuariosMap.values()).filter(u => u.autorizado).length;
        const ultimoEvento = historico.find(h => !h.bloqueado) || historico[0] || null;

        return res.status(200).json({
            campusId,
            campusNome,
            resumo: {
                usuariosQueLogaram,
                contasAutorizadas,
                totalAcessos: totalAcessosAutorizados,
                tentativasBloqueadas,
                ultimoAcesso: ultimoEvento
                    ? {
                        timestamp: ultimoEvento.timestamp,
                        email: ultimoEvento.email,
                        nome: ultimoEvento.nome,
                        dispositivo: ultimoEvento.dispositivo
                    }
                    : null
            },
            usuarios,
            historico
        });
    } catch (error) {
        console.error('[GET /api/acessos] Erro:', error);
        return res.status(500).json({ error: 'Erro ao consultar histórico de acessos.' });
    }
});

app.delete('/api/acessos', requireIfprAuth, requireCampusAccess, requireCampusAdmin, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    const campusId = req.campusId;
    const incluirUsuarios = req.query.incluirUsuarios === 'true';

    try {
        const resultHistorico = await db.collection('acessos_historico').deleteMany({ campusId });
        let usuariosRemovidos = 0;
        if (incluirUsuarios) {
            const resultUsuarios = await db.collection('acessos_usuarios').deleteMany({ campusId });
            usuariosRemovidos = resultUsuarios.deletedCount || 0;
        }

        await db.collection('logs_alteracoes').insertOne({
            timestamp: new Date(),
            usuario: req.authUser.email,
            campusId,
            semestre: 'Sistema',
            turma: 'Acessos',
            resumoAlteracoes: [
                `Histórico de acessos limpo (${resultHistorico.deletedCount || 0} registros${incluirUsuarios ? `, ${usuariosRemovidos} perfis resetados` : ''}).`
            ]
        });

        return res.status(200).json({
            message: 'Registros de acesso removidos com sucesso.',
            historicoRemovido: resultHistorico.deletedCount || 0,
            usuariosRemovidos
        });
    } catch (error) {
        console.error('[DELETE /api/acessos] Erro:', error);
        return res.status(500).json({ error: 'Erro ao limpar registros de acesso.' });
    }
});

// =========================================================================
// IMPORTAÇÃO, STAGING E EXPORTAÇÃO FET
// =========================================================================

app.post('/api/upload/fet', requireIfprAuth, requireCampusAccess, upload.single('fetFile'), async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo foi enviado.' });

    const campusId = req.campusId;

    try {
        const xmlData = req.file.buffer.toString('utf-8');
        const parser = new xml2js.Parser({ explicitArray: true });
        const parsedXml = await parser.parseStringPromise(xmlData);

        const fetData = parsedXml.fet;
        let semestre = fetData.Semestre?.[0] || getValue(fetData, 'Semestre') || req.body?.semestre;

        if (!semestre) {
            return res.status(400).json({ error: "Arquivo FET inválido: a tag <Semestre> é obrigatória." });
        }

        const collections = {
            staging_professores: fetData.Teachers_List?.[0]?.Teacher?.map(t => ({
                Teacher: getValue(t, 'Name'),
                Comments: getValue(t, 'Comments'),
                semestre,
                campusId
            })) || [],
            staging_disciplinas: fetData.Subjects_List?.[0]?.Subject?.map(s => ({
                Subject: getValue(s, 'Name'),
                Comments: getValue(s, 'Comments'),
                semestre,
                campusId
            })) || [],
            staging_turmas: fetData.Students_List?.[0]?.Year?.map(y => ({
                Year: getValue(y, 'Name'),
                Comments: getValue(y, 'Comments'),
                semestre,
                campusId
            })) || [],
            staging_salas: fetData.Rooms_List?.[0]?.Room?.map(r => ({
                Room: getValue(r, 'Name'),
                Building: getValue(r, 'Building'),
                semestre,
                campusId
            })) || [],
            staging_atividades: fetData.Activities_List?.[0]?.Activity?.map(a => ({
                activityId: getValue(a, 'Id'),
                teacher: getValue(a, 'Teacher'),
                subject: getValue(a, 'Subject'),
                students: getValue(a, 'Students'),
                semestre,
                campusId
            })) || [],
            staging_regras: []
        };

        const allRules = [];
        const timeConstraints = fetData.Time_Constraints_List?.[0] || {};
        const spaceConstraints = fetData.Space_Constraints_List?.[0] || {};
        const allConstraints = { ...timeConstraints, ...spaceConstraints };

        for (const constraintType in allConstraints) {
            if (constraintType === '$') continue;
            for (const constraintData of allConstraints[constraintType]) {
                const rule = mapConstraintToRule(constraintType, constraintData);
                rule.semestre = semestre;
                rule.campusId = campusId;
                allRules.push(rule);
            }
        }
        collections.staging_regras = allRules;

        const transactionResult = {};

        for (const [collectionName, data] of Object.entries(collections)) {
            const collection = db.collection(collectionName);
            // Apaga SOMENTE os dados de staging deste campus e semestre
            await collection.deleteMany({ campusId, semestre });

            if (data.length > 0) {
                const insertResult = await collection.insertMany(data);
                transactionResult[collectionName] = insertResult.insertedCount;
            } else {
                transactionResult[collectionName] = 0;
            }
        }

        const successMessage = `Arquivo FET Staging para o campus '${campusId}' (${semestre}) importado com sucesso! ` +
            `Docentes: ${transactionResult.staging_professores || 0}, ` +
            `Disciplinas: ${transactionResult.staging_disciplinas || 0}, ` +
            `Turmas: ${transactionResult.staging_turmas || 0}, ` +
            `Salas: ${transactionResult.staging_salas || 0}, ` +
            `Aulas: ${transactionResult.staging_atividades || 0}, ` +
            `Regras: ${transactionResult.staging_regras || 0}.`;

        res.status(200).json({ message: successMessage });
    } catch (error) {
        console.error("[POST /api/upload/fet] Erro:", error);
        res.status(500).json({ error: 'Falha ao processar o arquivo FET.' });
    }
});

app.get('/api/exportar/fet-aprimorado/:semestre', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.params;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const [
            professores, disciplinas, turmas, salas, atividades, regrasStaging, regrasCustomizadas
        ] = await Promise.all([
            db.collection('staging_professores').find({ campusId, semestre }).toArray(),
            db.collection('staging_disciplinas').find({ campusId, semestre }).toArray(),
            db.collection('staging_turmas').find({ campusId, semestre }).toArray(),
            db.collection('staging_salas').find({ campusId, semestre }).toArray(),
            db.collection('staging_atividades').find({ campusId, semestre }).toArray(),
            db.collection('staging_regras').find({ campusId, semestre }).toArray(),
            db.collection('regras').find({ campusId, semestre, active: true }).toArray()
        ]);

        const fetObject = {
            fet: {
                '$': { version: "7.2.6" },
                Semestre: semestre,
                Teachers_List: { Teacher: professores.map(p => ({ Name: p.Teacher, Comments: p.Comments })) },
                Subjects_List: { Subject: disciplinas.map(d => ({ Name: d.Subject, Comments: d.Comments })) },
                Students_List: { Year: turmas.map(t => ({ Name: t.Year, Comments: t.Comments })) },
                Rooms_List: { Room: salas.map(s => ({ Name: s.Room, Building: s.Building })) },
                Activities_List: {
                    Activity: atividades.map(a => ({
                        Id: a.activityId, Teacher: a.teacher, Subject: a.subject, Students: a.students
                    }))
                },
                Time_Constraints_List: {},
                Space_Constraints_List: {}
            }
        };

        const todasAsRegras = [...regrasStaging, ...regrasCustomizadas];

        for (const rule of todasAsRegras) {
            const isSpace = rule.category === 'space' ||
                rule.type.toLowerCase().includes('space') ||
                rule.type.toLowerCase().includes('room');
            const listName = isSpace ? 'Space_Constraints_List' : 'Time_Constraints_List';
            const constraintType = rule.type;

            const constraintData = {};
            for (const key in (rule.details || {})) {
                if (Array.isArray(rule.details[key])) {
                    constraintData[key] = rule.details[key].map(item => {
                        const newItem = {};
                        for (const subKey in item) {
                            newItem[subKey] = item[subKey];
                        }
                        return newItem;
                    });
                } else {
                    constraintData[key] = rule.details[key];
                }
            }
            constraintData.Weight_Percentage = rule.weight || "100";
            constraintData.Active = (rule.active === true).toString();

            if (!fetObject.fet[listName][constraintType]) {
                fetObject.fet[listName][constraintType] = [];
            }
            fetObject.fet[listName][constraintType].push(constraintData);
        }

        const builder = new xml2js.Builder({
            headless: false,
            renderOpts: { 'pretty': true, 'indent': '  ', 'newline': '\n' }
        });
        const xmlContent = builder.buildObject(fetObject);

        const fileName = `fet_aprimorado_${campusId}_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(xmlContent);
    } catch (error) {
        console.error("[GET /api/exportar/fet-aprimorado] Erro:", error);
        res.status(500).json({ error: 'Falha ao gerar o arquivo FET aprimorado.' });
    }
});

app.post('/api/exportar/fet-aprimorado', requireIfprAuth, requireCampusAccess, upload.single('fetFile'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo FET base foi enviado.' });

    const { semestre } = req.body;
    const campusId = req.campusId;
    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });

    try {
        const originalFileContent = req.file.buffer.toString('utf-8');
        const dataLoader = new LoadDataFull(originalFileContent, 'content');
        await dataLoader.load();

        const newConstraints = await buildConstraintsFromConfig(dataLoader, db, campusId, semestre);
        const newConstraintsXml = newConstraints.map(c => c.getXML()).join('\n');

        const insertionPoint = '</Time_Constraints_List>';
        if (!originalFileContent.includes(insertionPoint)) {
            throw new Error("Tag </Time_Constraints_List> não encontrada no arquivo FET base.");
        }
        const updatedFileContent = originalFileContent.replace(insertionPoint, `\n${newConstraintsXml}\n${insertionPoint}`);

        const fileName = `fet_aprimorado_${campusId}_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(updatedFileContent);
    } catch (error) {
        console.error("[POST /api/exportar/fet-aprimorado] Erro:", error);
        res.status(500).json({ error: `Falha ao gerar o arquivo: ${error.message}` });
    }
});

app.post('/api/fet/aprimorar', requireIfprAuth, requireCampusAccess, upload.single('fetFile'), async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo FET base foi enviado.' });

    const { semestre } = req.body;
    const campusId = req.campusId;
    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });

    try {
        const originalFileContent = req.file.buffer.toString('utf-8');
        const { xmlContent: aprimoradoFileContent, changelog } = await aprimorarConteudoFet(originalFileContent, campusId, semestre);

        const aprimoradosCollection = db.collection('fet_aprimorados');
        await aprimoradosCollection.updateOne(
            { campusId, semestre },
            {
                $set: {
                    campusId,
                    semestre,
                    xmlContent: aprimoradoFileContent,
                    changelog,
                    createdAt: new Date()
                }
            },
            { upsert: true }
        );

        res.status(200).json({
            message: 'Arquivo processado com sucesso. Valide as alterações abaixo.',
            changelog
        });
    } catch (error) {
        console.error("[POST /api/fet/aprimorar] Erro:", error);
        res.status(500).json({ error: `Falha ao processar o arquivo: ${error.message}` });
    }
});

app.get('/api/fet/download-aprimorado/:semestre', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre } = req.params;
    const campusId = req.campusId;
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const aprimoradoDoc = await db.collection('fet_aprimorados').findOne({ campusId, semestre });
        if (!aprimoradoDoc || !aprimoradoDoc.xmlContent) {
            return res.status(404).json({ error: `Nenhum arquivo aprimorado encontrado para o campus ${campusId} no semestre ${semestre}.` });
        }

        const fileName = `fet_aprimorado_${campusId}_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(aprimoradoDoc.xmlContent);
    } catch (error) {
        console.error("[GET /api/fet/download-aprimorado] Erro:", error);
        res.status(500).json({ error: 'Falha ao buscar o arquivo para download.' });
    }
});

app.post('/api/staging/aprimorar-regras', requireIfprAuth, requireCampusAccess, async (req, res) => {
    const { semestre, usuario } = req.body;
    const campusId = req.campusId;

    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const fetBaseContent = await gerarArquivoFET(db, semestre, campusId);
        if (!fetBaseContent || typeof fetBaseContent !== 'string' || fetBaseContent.length < 100) {
            throw new Error('Falha ao gerar o arquivo FET base a partir do staging.');
        }

        const dataLoader = new LoadDataFull(fetBaseContent, 'content');
        await dataLoader.load();
        if (!dataLoader.activitiesList || dataLoader.activitiesList.activities.length === 0) {
            throw new Error('LoadDataFull não conseguiu processar o arquivo FET gerado.');
        }

        const newConstraints = await buildConstraintsFromConfig(dataLoader, db, campusId, semestre);
        if (!Array.isArray(newConstraints)) {
            throw new Error('A construção de regras customizadas falhou.');
        }

        if (newConstraints.length === 0) {
            return res.status(200).json({
                message: 'Nenhuma regra customizada ativa encontrada para aplicar.',
                changelog: ['Nenhuma regra customizada para aplicar.']
            });
        }

        const newConstraintsXml = newConstraints.map(c => c.getXML()).join('\n');
        const insertionPoint = '</Time_Constraints_List>';
        if (!fetBaseContent.includes(insertionPoint)) {
            throw new Error("Tag </Time_Constraints_List> não encontrada no arquivo FET gerado a partir do staging.");
        }

        const aprimoradoFileContent = fetBaseContent.replace(insertionPoint, `\n${newConstraintsXml}\n${insertionPoint}`);

        const changelog = newConstraints.map(c => {
            if (typeof c.getTargetDescription === 'function') {
                return `Regra customizada aplicada: ${c.getTargetDescription()}`;
            }
            return `Regra customizada aplicada: ${c.constructor.name}`;
        });

        await db.collection('fet_aprimorados').updateOne(
            { campusId, semestre },
            {
                $set: {
                    campusId,
                    semestre,
                    xmlContent: aprimoradoFileContent,
                    changelog,
                    createdAt: new Date()
                }
            },
            { upsert: true }
        );

        await db.collection('staging_changelog').insertOne({
            campusId,
            semestre,
            timestamp: new Date(),
            usuario: usuario || req.authUser.email || 'Sistema',
            changelog
        });

        res.status(200).json({ message: 'Dados de staging aprimorados com sucesso e salvos.', changelog });
    } catch (error) {
        console.error("[POST /api/staging/aprimorar-regras] Erro:", error);
        res.status(500).json({ error: `Falha ao aprimorar as regras de staging para o semestre: ${semestre}` });
    }
});

async function gerarArquivoFET(db, semestre, campusId) {
    const [
        professores, disciplinas, turmas, salas, atividades, regrasStaging
    ] = await Promise.all([
        db.collection('staging_professores').find({ campusId, semestre }).toArray(),
        db.collection('staging_disciplinas').find({ campusId, semestre }).toArray(),
        db.collection('staging_turmas').find({ campusId, semestre }).toArray(),
        db.collection('staging_salas').find({ campusId, semestre }).toArray(),
        db.collection('staging_atividades').find({ campusId, semestre }).toArray(),
        db.collection('staging_regras').find({ campusId, semestre }).toArray()
    ]);

    const fetObject = {
        fet: {
            '$': { version: "7.2.6" },
            Semestre: semestre,
            Teachers_List: { Teacher: professores.map(p => ({ Name: p.Teacher, Comments: p.Comments })) },
            Subjects_List: { Subject: disciplinas.map(d => ({ Name: d.Subject, Comments: d.Comments })) },
            Students_List: { Year: turmas.map(t => ({ Name: t.Year, Comments: t.Comments })) },
            Rooms_List: { Room: salas.map(s => ({ Name: s.Room, Building: s.Building })) },
            Activities_List: {
                Activity: atividades.map(a => ({
                    Id: a.activityId, Teacher: a.teacher, Subject: a.subject, Students: a.students
                }))
            },
            Time_Constraints_List: {},
            Space_Constraints_List: {}
        }
    };

    for (const rule of regrasStaging) {
        const listName = rule.type.toLowerCase().includes('space') || rule.type.toLowerCase().includes('room')
            ? 'Space_Constraints_List'
            : 'Time_Constraints_List';
        const constraintType = rule.type;

        const details = rule.details || {};
        const constraintData = {
            ...details,
            Weight_Percentage: rule.weight || "100",
            Active: (rule.active === true).toString()
        };

        if (!fetObject.fet[listName][constraintType]) {
            fetObject.fet[listName][constraintType] = [];
        }
        fetObject.fet[listName][constraintType].push(constraintData);
    }

    const builder = new xml2js.Builder({
        headless: false,
        renderOpts: { 'pretty': true, 'indent': '  ', 'newline': '\n' }
    });

    return builder.buildObject(fetObject);
}

// --- Middleware de Tratamento de Erro de Banco Offline ---
app.use((err, req, res, next) => {
    if (err && (err.name === 'MongooseError' || err.name === 'MongoNetworkError' || err.message?.includes('buffering timed out'))) {
        console.warn('[AI Studio] Database offline — returning mock response');
        if (req.method === 'GET') {
            return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
        }
        return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
    }
    next(err);
});

// --- Inicialização do Servidor ---
app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Servidor da API rodando na porta ${port} (0.0.0.0)`);
    connectToDb();
});
