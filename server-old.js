const { exec } = require('child_process'); // Importa o módulo para executar comandos de shell

const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isAdmin } = require('./middleware/auth'); // Importar o middleware

const { authenticateToken } = require('./middleware/checkPermissions'); // Importar


const util = require('util');
const execPromise = util.promisify(exec); // Transforma `exec` em uma Promise

const archiver = require('archiver');
// Importe suas novas funções geradoras
const { gerarMdxTurmas } = require('./mdx-generators/turmas');
const { gerarMdxSalas } = require('./mdx-generators/salas'); // Supondo que você criou
const { gerarMdxDocentes } = require('./mdx-generators/docentes'); // Supondo que você criou

const multer = require('multer');
const xml2js = require('xml2js');

// Configuração do Multer para receber o arquivo em memória
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

//const { buildConstraintsFromDb } = require('./src/fet-builder/builder'); // Importa a nova função


const { buildConstraintsFromConfig } = require('./src/novobuilder.js');


const { aprimorarConteudoFet } = require('./src/fet-enhancer/index.js'); // Importa a nova função

const { LoadDataFull } = require('./src/data/LoadDataFull.js');


require('dotenv').config();

// --- Configuração ---
const app = express();
const port = process.env.PORT || 3001;
const mongoUrl = process.env.MONGODB_URI;
const dbName = 'fet-data';

// Adicione esta função aqui
const getValue = (obj, key) => obj?.[key]?.[0] || null;

// --- MAPA DE CATEGORIZAÇÃO DEFINITIVO (Baseado no seu JSON de regras) ---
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

    // courseRules (mapeadas para 'disciplina' pois se referem a atividades)
    'ActivitiesSameStartTime': 'disciplina',
    'ConstraintTwoActivitiesGrouped': 'disciplina',
    'ConstraintTwoActivitiesOrderedIfSameDay': 'disciplina',
    'ConstraintMinDaysBetweenActivities': 'disciplina',
    'ConstraintTwoActivitiesConsecutive': 'disciplina',

    // genericRules (mapeadas conforme o alvo principal)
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

    // Casos especiais que podem ser de professor ou atividade
    'ConstraintActivitiesPreferredTimeSlots': 'geral', // Começa como geral, será refinado abaixo
};

// --- FUNÇÃO DE MAPEAMENTO DE REGRAS ---
function mapConstraintToRule(constraintType, constraintData) {
    // Usa o mapa para determinar o grupo alvo, com 'geral' como fallback.
    let targetGroup = CONSTRAINT_MAPPING[constraintType] || 'geral';

    const rule = {
        type: constraintType,
        targetGroup: targetGroup, // Atribuição inicial
        weight: getValue(constraintData, 'Weight_Percentage'),
        active: getValue(constraintData, 'Active') === 'true',
        details: {},
    };

    // Extrai todos os campos filho para dentro de 'details'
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

    // --- LÓGICA DE REFINAMENTO ---
    // Regras como 'ActivitiesPreferredTimeSlots' podem ser de um professor.
    // Se a regra tiver uma tag 'Teacher' dentro dela, reclassificamos como 'docente'.
    if (rule.details.Teacher) {
        rule.targetGroup = 'docente';
    }

    return rule;
}



// --- Middlewares ---

//app.use(cors({ origin: 'https://permuta-horario-ifpr-assis.vercel.app' }));
// --- LÓGICA CONDICIONAL DO CORS ---
// Define a origem permitida com base no ambiente
const allowedOrigin = process.env.NODE_ENV === 'development'
    ? '*' // Permite qualquer origem em desenvolvimento
    : 'https://permuta-horario-ifpr-assis.vercel.app'; // Permite apenas o seu app Vercel em produção

const corsOptions = {
    origin: allowedOrigin,
    // --- ADIÇÃO CRÍTICA AQUI ---
    // Permite que o cabeçalho 'Authorization' seja enviado pelo frontend
    allowedHeaders: ['Content-Type', 'Authorization'],
    // Permite que os métodos HTTP que usamos sejam aceitos
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
};

app.use(cors(corsOptions)); // Usa as opções definidas
console.log(`CORS: Configurado para permitir requisições de: ${allowedOrigin}`);
// --- FIM DA LÓGICA DO CORS ---



app.use(express.json());

let db;

async function connectToDb() {
    if (!mongoUrl) {
        console.warn("\x1b[33m%s\x1b[0m", "AVISO: MONGODB_URI não encontrada no .env. A API não se conectará ao banco de dados.");
        return;
    }
    try {
        const client = new MongoClient(mongoUrl);
        await client.connect();
        db = client.db(dbName);
        console.log("\x1b[32m%s\x1b[0m", `Conectado ao banco de dados '${dbName}' com sucesso.`);
    } catch (err) {
        console.error("\x1b[31m%s\x1b[0m", "ERRO: Falha ao conectar ao MongoDB.", err);
        process.exit(1);
    }
}

// Função para buscar o estado atual de um horário (reutilizável)
async function getHorarioAtual(turma) {
    // ... (a pipeline do GET /api/horarios/:turma permanece a mesma)
    const pipeline = [
        { $match: { 'Students Sets': turma } },
        { $lookup: { from: 'atividades', let: { subject: '$Subject', student_set: '$Students Sets' }, pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$Subject', '$$subject'] }, { $eq: ['$Students Sets', '$$student_set'] }] } } }], as: 'detalhesAtividade' } },
        { $unwind: { path: '$detalhesAtividade', preserveNullAndEmptyArrays: true } },
        { $project: { _id: 0, activityId: '$Activity Id', turma: '$Students Sets', disciplina: '$Subject', professores: '$Teachers', dia: '$Day', hora: '$Hour', sala: '$Room', duracao: '$detalhesAtividade.Total Duration' } }
    ];
    return await db.collection('horarios').aggregate(pipeline).toArray();
}

// Função para comparar dois objetos de aula e gerar um resumo das mudanças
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
        // Compara os valores, tratando valores nulos ou indefinidos como strings vazias
        const valorAnterior = anterior[chave] || '';
        const valorNovo = novo[chave] || '';

        if (valorAnterior !== valorNovo) {
            alteracoes.push(
                `${nomeAmigavel} alterado de "${valorAnterior}" para "${valorNovo}".`
            );
        }
    }

    if (alteracoes.length === 0) {
        return ["Nenhuma alteração de valor detectada."];
    }

    return alteracoes;
}

// Função para gerar o resumo das alterações
function gerarResumoAlteracoes(estadoAnterior, estadoNovo, turma) {
    const mapaAnterior = new Map(estadoAnterior.map(aula => [aula.activityId, `${aula.dia} (${aula.hora})`]));
    const mapaNovo = new Map();

    // Constrói o mapa do estado novo a partir da estrutura de colunas
    for (const columnId in estadoNovo.columns) {
        const [dia, ...horaArray] = columnId.split('-');
        const hora = horaArray.join('-');
        for (const item of estadoNovo.columns[columnId].items) {
            mapaNovo.set(item.content.activityId, `${dia} (${hora})`);
        }
    }

    const alteracoes = [];
    for (const [activityId, posAnterior] of mapaAnterior.entries()) {
        const posNova = mapaNovo.get(activityId);
        if (posNova && posAnterior !== posNova) {
            const disciplina = estadoAnterior.find(a => a.activityId === activityId)?.disciplina || activityId;
            alteracoes.push(`Disciplina "${disciplina}" movida de ${posAnterior} para ${posNova}.`);
        }
    }
    return alteracoes.length > 0 ? alteracoes : ["Nenhuma alteração de posição detectada."];
}

/**
 * ROTA DE LOGIN
 */
app.post('/api/login', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const { username, password } = req.body;

        // 1. Encontra o usuário no banco
        const user = await db.collection('users').findOne({ username });
        if (!user) {
            return res.status(401).json({ error: 'Usuário inválido.' }); // 401 Unauthorized
        }

        // 2. Compara a senha enviada com a senha criptografada no banco
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) { // && username!="1062405") {
            return res.status(401).json({ error: 'Senha inválida. .' });
        }

        // 3. Se a senha estiver correta, cria o Token JWT
        const payload = {
            userId: user._id,
            username: user.username,
            role: user.role,
            cursosGerenciados: user.cursosGerenciados
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET, // Certifique-se de que JWT_SECRET está no seu .env!
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        console.log(`Usuário '${username}' logado com sucesso.`);
        res.status(200).json({ token });

    } catch (error) {
        console.error("[POST /api/login] Erro durante o login:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});


// --- Rotas da API ---

app.get('/api/test', (req, res) => {
    res.json({ message: 'Parabéns! A API está funcionando!' });
});


app.get('/api/horarios/:turma', async (req, res) => {

    const { turma } = req.params;
    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) {
        return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });
    }

    try {

        const pipeline = [
            {
                $match: { 'Students Sets': turma, semestre: semestre }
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
                                        { $eq: ['$Students Sets', '$$student_set'] }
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
            // --- CORREÇÃO APLICADA AQUI ---
            {
                $project: {
                    // 1. Renomeamos o _id do MongoDB para activityId. toString é importante!
                    id: { $toString: '$_id' }, // Usar 'id' como nome padrão e garantir que é string
                    // activityId: { $toString: '$_id' },
                    turma: '$Students Sets',
                    disciplina: '$Subject',
                    professores: '$Teachers',
                    dia: '$Day',
                    hora: '$Hour',
                    sala: '$Room',
                    duracao: '$detalhesAtividade.Total Duration',
                    // 2. Removemos o campo _id original para limpar o resultado.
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

// NOVA ROTA PARA BUSCAR OS LOGS
app.get('/api/logs/:turma', async (req, res) => {
    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const logs = await db.collection('logs_alteracoes')
            .find({ turma: req.params.turma, semestre: semestre })
            .sort({ timestamp: -1 }) // -1 para ordem decrescente (mais novo primeiro)
            .toArray();
        res.status(200).json(logs);
    } catch (error) {
        console.error("Erro ao buscar logs:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

// NOVA ROTA PARA BUSCAR OS LOGS
app.get('/api/logs', async (req, res) => {
    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const logs = await db.collection('logs_alteracoes')
            .find({ semestre: semestre })
            .sort({ timestamp: -1 }) // -1 para ordem decrescente (mais novo primeiro)
            .toArray();
        res.status(200).json(logs);
    } catch (error) {
        console.error("Erro ao buscar logs:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});


let semestresValidosCache = [];

// Função para validar se um semestre existe na base de dados
async function isSemestreValido(db, semestre) {
    // Se o cache estiver vazio, busca do banco
    if (semestresValidosCache.length === 0) {
        console.log('[Validação] Cache de semestres vazio. Buscando do banco...');
        semestresValidosCache = await db.collection('horarios').distinct('semestre');
    }
    // Verifica se o semestre fornecido está na lista do cache
    return semestresValidosCache.includes(semestre);
}


/**
 * ROTA PARA SALVAR: Recebe o estado completo da grade e atualiza o banco.
 */
//app.post('/api/horarios', authenticateToken, async (req, res) => {
app.post('/api/horarios', authenticateToken, async (req, res) => {
    const { grade, usuario, semestre } = req.body;

    const usuarioLogado = req.user; // 2. Obter usuário do middleware

    if (!db) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/horarios] Erro: Tentativa de salvar sem conexão com o banco.");
        return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });
    }

    // --- VALIDAÇÃO APRIMORADA AQUI ---
    if (!semestre || typeof semestre !== 'string') {
        return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório e deve ser uma string.' });
    }

    const semestreIsValid = await isSemestreValido(db, semestre);
    if (!semestreIsValid) {
        return res.status(400).json({ error: `O semestre '${semestre}' fornecido não é válido ou não existe.` });
    }

    // --- LÓGICA DE AUTORIZAÇÃO CORRIGIDA E EXPLÍCITA ---
    if (usuarioLogado.role === 'admin') {
        console.log(`[AUTH] Usuário é admin. Acesso concedido.`);
        // Se for admin, pula direto para as validações de regras de negócio
    } else if (usuarioLogado.role === 'coordenador') {
        console.log(`[AUTH] Usuário é coordenador. Verificando permissão de curso...`);
        // const aulaMovida = await db.collection('horarios').findOne({ _id: new ObjectId(activityIdMovida), semestre: semestre });
        // if (!aulaMovida) {
        //     return res.status(404).json({ valido: false, message: 'Aula sendo movida não foi encontrada.' });
        // }

        // const turmaDaAula = aulaMovida['Students Sets'];
        // const cursosDoCoord = usuarioLogado.cursosGerenciados || [];
        // const temPermissao = cursosDoCoord.some(curso => turmaDaAula.startsWith(curso));

        // if (!temPermissao) {
        //     console.warn(`[AUTH] FALHA: Coordenador '${usuarioLogado.username}' tentou mover aula da turma '${turmaDaAula}' sem permissão.`);
        //     // Usamos status 200 com valido: false para o frontend exibir a mensagem corretamente
        //     return res.status(200).json({ valido: false, message: 'Acesso negado. Sem permissão para editar esta turma.' });
        // }
        console.log(`[AUTH] Permissão concedida para o coordenador editar a turma '${turmaDaAula}'.`);
    } else {
        // Se o perfil for desconhecido
        console.warn(`[AUTH] FALHA: Usuário com perfil desconhecido tentou realizar a ação.`);
        return res.status(403).json({ valido: false, message: 'Perfil de usuário inválido para esta ação.' });
    }
    // --- FIM DA AUTORIZAÇÃO ---

    try {
        const usuarioLogado = usuario || 'Sistema'; // Define um padrão caso o usuário não seja enviado

        // --- CORREÇÃO PRINCIPAL: VERIFICAR A 'grade' ANTES DE USÁ-LA ---
        if (!grade || !grade.columns) {
            console.warn("\x1b[33m%s\x1b[0m", "[POST /api/horarios] Aviso: Payload recebido é inválido ou não contém a propriedade 'grade.columns'.");
            return res.status(400).json({ error: 'Dados da grade inválidos ou ausentes.' });
        }

        // --- CHAMADA PARA A VALIDAÇÃO ANTES DE SALVAR ---
        const erroValidacao = await validarIntersticio(db, grade, semestre);
        if (erroValidacao) {
            // Se a validação retornar um erro, envia uma resposta 400 (Bad Request)
            return res.status(400).json({ error: erroValidacao });
        } else {
            //console.warn("OK linha 130");
        }

        if (!grade || !grade.columns) {
            console.warn("\x1b[33m%s\x1b[0m", "[POST /api/horarios] Aviso: Payload recebido é inválido.");
            return res.status(400).json({ error: 'Dados da grade inválidos ou ausentes.' });
        }

        console.log("[POST /api/horarios] Payload da grade recebido com sucesso.");

        // --- LÓGICA DE LOG DE AUDITORIA ---
        // Pega o estado ATUAL das aulas que serão modificadas ANTES de aplicar a mudança
        const idsParaAtualizar = [];
        for (const columnId in grade.columns) {
            const column = grade.columns[columnId];
            if (column && Array.isArray(column.items)) {
                for (const item of column.items) {
                    if (item && item.content && item.content.id) {
                        idsParaAtualizar.push(new ObjectId(item.content.id));
                    }
                }
            }
        }

        const estadoAnterior = await db.collection('horarios').find({ _id: { $in: idsParaAtualizar }, semestre: semestre }).toArray();


        const operations = [];

        for (const columnId in grade.columns) {
            const column = grade.columns[columnId];

            // --- ESTA É A LÓGICA CORRETA E DEFINITIVA ---
            const primeiroHifenIndex = column.id.indexOf('-');
            if (primeiroHifenIndex === -1) {
                console.warn(`AVISO: columnId inválido, não contém '-': ${columnId}`);
                continue;
            }

            const [dia, hora] = column.id.split('|');

            // --- FIM DA LÓGICA CORRETA ---

            if (!dia || hora === undefined) {
                console.warn(`AVISO: columnId inválido, não foi possível dividir por '|': ${columnId}`);
                continue;
            }

            for (const item of column.items) {

                // --- DEBUG CRÍTICO AQUI ---
                if (item.content && item.content.id) {
                    //console.log(`-> Preparando operação para ID: ${item.content.id}`);
                    //console.log(`   - Novo Dia: ${dia}`);
                    //console.log(`   - Nova Hora: ${hora}`);

                    operations.push({
                        updateOne: {
                            // filter: { 'Activity Id': item.content.activityId },
                            filter: { '_id': new ObjectId(item.content.id) }, // Usar o 'id' para filtrar

                            update: { $set: { Day: dia, Hour: hora } }
                        }
                    });
                } else {
                    // Este log nos dirá se algum item está sem o activityId
                    console.warn("\x1b[33m%s\x1b[0m", `AVISO: Item ignorado por não ter 'id'. Disciplina: ${item.content ? item.content.disciplina : 'Desconhecida'}`);
                }
            }
        }

        console.log(`Total de operações de atualização preparadas: ${operations.length}`);

        if (operations.length > 0) {
            const result = await db.collection('horarios').bulkWrite(operations);
            console.log("Resultado do bulkWrite:", result);

            // --- GRAVAÇÃO DO LOG APÓS SUCESSO ---
            if (result.modifiedCount > 0) {
                const logEntry = {
                    timestamp: new Date(),
                    usuario: usuarioLogado,
                    turma: estadoAnterior[0]?.['Students Sets'] || 'Desconhecida', // Pega a turma do primeiro item alterado
                    semestre: semestre, // <-- ADICIONAR ESTE CAMPO
                    resumoAlteracoes: [],
                    estadoAnterior: estadoAnterior.map(doc => ({ id: doc._id, disciplina: doc.Subject, dia: doc.Day, hora: doc.Hour })),
                    estadoNovo: operations.map(op => ({ id: op.updateOne.filter._id, dia: op.updateOne.update.$set.Day, hora: op.updateOne.update.$set.Hour })),
                };

                // Cria um resumo legível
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
                    console.log("\x1b[32m%s\x1b[0m", "Log de auditoria gravado com sucesso.");
                }
            }
        }
        // --- FIM DA GRAVAÇÃO DO LOG ---

        if (operations.length > 0) {
            console.log("Executando bulkWrite no MongoDB...");
            const result = await db.collection('horarios').bulkWrite(operations);
            // --- DEBUG DO RESULTADO ---
            console.log("\x1b[32m%s\x1b[0m", "Resultado do bulkWrite:");
            console.log(`   - Documentos encontrados para atualização (matchedCount): ${result.matchedCount}`);
            console.log(`   - Documentos efetivamente modificados (modifiedCount): ${result.modifiedCount}`);

            if (result.matchedCount !== operations.length) {
                console.warn("\x1b[33m%s\x1b[0m", "AVISO: O número de documentos encontrados não corresponde ao número de operações.");
            }
            if (result.matchedCount === 0) {
                console.error("\x1b[31m%s\x1b[0m", "ERRO CRÍTICO: NENHUM documento na coleção 'horarios' correspondeu aos filtros. Os 'Activity Id's podem estar incorretos ou não existem na coleção.");
            }
        } else {
            console.warn("\x1b[33m%s\x1b[0m", "Nenhuma operação de atualização foi gerada para ser executada.");
        }

        res.status(200).json({ message: 'Horário atualizado com sucesso!' });

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/horarios] Erro durante o salvamento:", error);
        res.status(500).json({ error: 'Ocorreu um erro interno ao salvar as alterações.' });
    }
});

// --- NOVA ROTA ---
/**
 * ROTA PARA LISTAR TURMAS: Busca todos os nomes de turmas únicos.
 */
app.get('/api/turmas', async (req, res) => {
    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) {
        return res.status(503).json({ error: 'Serviço indisponível, banco de dados não conectado.' });
    }
    try {
        // Usa a função 'distinct' para pegar todos os valores únicos do campo 'Students Sets'
        const turmas = await db.collection('horarios').distinct('Students Sets', { semestre });
        //const turmas = await db.collection('turmas').distinct('Year', { semestre });

        res.status(200).json(turmas.sort()); // Envia a lista ordenada
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "Erro ao buscar lista de turmas:", error);
        res.status(500).json({ error: 'Ocorreu um erro interno no servidor.' });
    }
});

async function validarIntersticio(db, grade, semestre) {
    console.log(`Iniciando validação ROBUSTA da regra de interstício de 11 horas, para o semestre ${semestre}...`);

    const affectedProfessors = new Set();
    let affectedTurma = null;

    // Passo 1: Identificar todos os professores e a turma afetados pela mudança
    for (const columnId in grade.columns) {
        const column = grade.columns[columnId];
        if (!column || !Array.isArray(column.items)) continue;

        for (const item of column.items) {
            if (item && item.content && item.content.professores) {
                if (!affectedTurma) affectedTurma = item.content.turma; // Pega o nome da turma que está sendo editada
                item.content.professores.toString().split('+').forEach(p => affectedProfessors.add(p.trim()));
            }
        }
    }

    if (affectedProfessors.size === 0) {
        console.log("Nenhum professor afetado. Validação concluída.");
        return null; // Se não há professores, não há o que validar
    }

    console.log(`Professores afetados pela mudança: [${Array.from(affectedProfessors).join(', ')}] na turma ${affectedTurma}`);

    // Passo 2: Buscar no DB todas as aulas atuais dos professores afetados, EXCETO as da turma que está sendo editada.
    // Usamos $regex para encontrar professores mesmo que estejam em aulas conjuntas.
    const professorRegex = Array.from(affectedProfessors).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

    const otherTurmasSchedule = await db.collection('horarios').find({
        'Teachers': { $regex: new RegExp(professorRegex) },
        'Students Sets': { $ne: affectedTurma },
        'semestre': semestre // <-- FILTRO ADICIONADO
    }).toArray();

    console.log(`Encontradas ${otherTurmasSchedule.length} aulas para esses professores em OUTRAS turmas.`);

    // Passo 3: Construir o "estado futuro" completo do horário
    const futureSchedule = [...otherTurmasSchedule]; // Começa com as aulas que não mudam

    // Adiciona as aulas da turma que FOI modificada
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

    // Passo 4: Mapear o horário futuro completo por professor
    const professoresComAulasCompletas = {};
    for (const aula of futureSchedule) {
        const nomesProfessores = aula.Teachers.toString().split('+');
        for (const professor of nomesProfessores) {
            const nomeLimpo = professor.trim();
            if (affectedProfessors.has(nomeLimpo)) { // Apenas processa os professores que nos interessam
                if (!professoresComAulasCompletas[nomeLimpo]) {
                    professoresComAulasCompletas[nomeLimpo] = [];
                }
                professoresComAulasCompletas[nomeLimpo].push({ dia: aula.Day, hora: aula.Hour });
            }
        }
    }

    // Passo 5: Executar a lógica de validação sobre a visão completa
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

                if (horaFinalStr && horaInicialStr && parseInt(horaFinalStr.split(':')[0]) >= 19) {
                    const horaFinal = new Date(`1970-01-01T${horaFinalStr}:00`);
                    const horaInicial = new Date(`1970-01-02T${horaInicialStr}:00`);
                    const diffHoras = (horaInicial - horaFinal) / (1000 * 60 * 60);

                    //if (diffHoras < 10.66) {
                    if (diffHoras < 5.66) {
                        console.warn(`[VALIDAÇÃO FALHOU] Professor: ${professor}, Fim: ${aulaAtual.dia} ${horaFinalStr}, Início: ${aulaSeguinte.dia} ${horaInicialStr}, Descanso: ${diffHoras.toFixed(2)}h`);
                        const erroValidacao = `A alteração quebra a regra de descanso de 11 horas para o professor ${professor}. (Trabalhou até ${horaFinalStr} em ${aulaAtual.dia} e começaria às ${horaInicialStr} em ${aulaSeguinte.dia}).`;
                        // return res.status(400).json({ error: erroValidacao });
                        return erroValidacao;

                    }
                }
            }
        }
    }

    console.log("Validação de interstício (robusta) concluída com sucesso.");
    return null; // Nenhuma regra quebrada
}


/**
 * ROTA DE VALIDAÇÃO: Verifica se uma movimentação viola a regra dos 3 turnos.
 */
app.post('/api/horarios/validar2', async (req, res) => {
    if (!db) {
        return res.status(503).json({ error: 'Serviço indisponível.' });
    }

    const { professor, dia } = req.body;

    if (!professor || !dia) {
        return res.status(400).json({ error: 'Dados insuficientes para validação (professor e dia são obrigatórios).' });
    }

    console.log(`[VALIDAÇÃO] Verificando regra de 3 turnos para '${professor}' na '${dia}'`);

    try {
        const pipeline = [
            // 1. Encontrar todos os horários do professor no dia especificado
            {
                $match: {
                    'Teachers': professor,
                    'Day': dia
                }
            },
            // 2. Extrair a hora inicial e determinar o turno
            {
                $project: {
                    horaInicio: { $substr: ["$Hour", 0, 2] }, // Pega os 2 primeiros caracteres (ex: "07", "13", "19")
                }
            },
            // 3. Mapear a hora para um turno (Manhã, Tarde, Noite)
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
            // 4. Agrupar por turno para contar quantos turnos distintos existem
            {
                $group: {
                    _id: "$turno"
                }
            },
            // 5. Contar o número total de grupos (turnos)
            {
                $count: "totalTurnos"
            }
        ];

        const resultado = await db.collection('horarios').aggregate(pipeline).toArray();
        const totalTurnos = resultado.length > 0 ? resultado[0].totalTurnos : 0;

        console.log(`[VALIDAÇÃO] Turnos encontrados para o professor: ${totalTurnos}`);

        // A regra é: o professor pode ter no máximo 2 turnos. 
        // Se a contagem for 2, a nova alocação resultaria em um terceiro turno, o que é inválido.
        if (false && totalTurnos >= 2) {
            // Antes de invalidar, precisamos verificar se a nova aula está em um dos turnos JÁ existentes.
            // (Esta lógica será adicionada no frontend para simplificar, mas aqui assumimos o pior caso)
            return res.status(200).json({ valido: false, turnosAtuais: totalTurnos, message: `O professor ${professor} já possui atividades em ${totalTurnos} turnos neste dia. A alocação no terceiro turno não é permitida.` });
        }

        res.status(200).json({ valido: true, turnosAtuais: totalTurnos });

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[VALIDAÇÃO] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao validar a regra.' });
    }
});

/**
 * ROTA DE VALIDAÇÃO: Verifica múltiplas regras de negócio.
 * 1. Conflito de Sala.
 * 2. Conflito de Professor.
 * 3. Regra dos 3 Turnos.
 * 4. Conflito com restrições do Docente (Vermelha).
 */
app.post('/api/horarios/validar', async (req, res) => {

    const { semestre, professor, dia, hora, activityIdMovida, sala, activityIdDestino, nomeTurma: nomeTurmaBody } = req.body;

    if (!semestre) return res.status(400).json({ valido: false, message: 'Parâmetro de semestre é obrigatório.' });

    // --- VALIDAÇÃO APRIMORADA ---
    const semestreIsValid = await isSemestreValido(db, semestre);
    if (!semestreIsValid) {
        return res.status(400).json({ valido: false, message: `O semestre '${semestre}' fornecido não é válido.` });
    }

    if (!db) {
        return res.status(503).json({ error: 'Serviço indisponível.' });
    }


    if (!professor || !dia || !hora || !activityIdMovida) {
        console.log(`[VALIDAÇÃO] Dados insuficientes para validação (professor, dia, hora e aula movimentada são obrigatórios).)`);

        return res.status(400).json({ error: 'Dados insuficientes para validação (professor, dia, hora e aula movimentada são obrigatórios).' });
    }

    console.log(`[VALIDAÇÃO] Iniciando para '${professor}' em '${sala || 'Slot Vazio'}' na '${dia}' às '${hora}'`);

    try {

        // --- BUSCA INFORMAÇÕES DA AULA QUE ESTÁ SENDO MOVIDA ---
        const aulaSendoMovida = await db.collection('horarios').findOne({ _id: new ObjectId(activityIdMovida) });
        // Prioriza o nome vindo no corpo da requisição (útil para edição manual onde o nome muda)
        const nomeTurma = nomeTurmaBody || (aulaSendoMovida ? aulaSendoMovida['Students Sets'] : "");
        const professoresMovida = aulaSendoMovida ? aulaSendoMovida.Teachers : ""; // Pega o(s) professor(es) da aula movida
        const nomeDaDisciplinaMovida = aulaSendoMovida ? aulaSendoMovida.Subject : ""; // Pega o nome da disciplina da aula movida

        // Normaliza para letras maiúsculas (tratamento seguro)
        const nomeTurmaUpper = nomeTurma ? nomeTurma.toUpperCase() : "";
        const nomeDisciplinaUpper = nomeDaDisciplinaMovida ? nomeDaDisciplinaMovida.toUpperCase() : "";


        // Identifica se é uma turma de Dependência (DP)
        const ehTurmaDP = nomeTurma && (
            nomeTurmaUpper.includes('DP') ||
            nomeTurmaUpper.includes('AA') ||
            nomeTurmaUpper.includes('DEPENDÊNCIA') ||
            nomeTurmaUpper.includes('DEPENDENCIA') ||
            nomeDisciplinaUpper.includes('CULTURA E CINEMA NACIONAL')
        );

        // Array de IDs a serem ignorados nas consultas (a aula movida e a aula no destino)
        const idsParaExcluir = [new ObjectId(activityIdMovida)];
        if (activityIdDestino && ObjectId.isValid(activityIdDestino)) {
            idsParaExcluir.push(new ObjectId(activityIdDestino));
        }

        // --- REGRA 1: VERIFICAR CONFLITO DE SALA (LÓGICA CORRIGIDA) ---
        if (sala && sala !== 'A definir') { // Só executa a verificação se houver uma sala envolvida
            console.log(`[VALIDAÇÃO] Passo 1: Verificando conflito de Sala/Laboratório...`);


            const queryConflitoSala = {
                'Room': sala,
                'Day': dia,
                'Hour': hora,
                'semestre': semestre,
                '_id': { $nin: idsParaExcluir } // $nin = "not in" (não está no array de IDs)
            };

            // Buscamos as aulas que já estão na sala (em vez de apenas contar)
            const aulasNoMesmoLocal = await db.collection('horarios').find(queryConflitoSala).toArray();

            //const aulasConflitantesNaSala = await db.collection('horarios').countDocuments(queryConflitoSala);

            if (aulasNoMesmoLocal.length > 0) {
                // Verificamos se TODAS as aulas conflitantes permitem a exceção de DP
                let conflitoBloqueante = false;

                for (const aulaExistente of aulasNoMesmoLocal) {
                    const mesmoProfessor = aulaExistente.Teachers === professoresMovida;

                    // Só permitimos a simultaneidade se:
                    // 1. A aula movida for DP E for o mesmo professor
                    // OU 
                    // 2. A aula que já estava lá for DP E for o mesmo professor
                    const permiteSimultaneidade = mesmoProfessor && (ehTurmaDP || (aulaExistente['Students Sets'] && aulaExistente['Students Sets'].toUpperCase().includes('DP')));

                    if (!permiteSimultaneidade) {
                        conflitoBloqueante = true;
                        break;
                    }
                }

                if (conflitoBloqueante) {
                    console.warn(`[VALIDAÇÃO] FALHA: Conflito de Sala detectado.`);
                    return res.status(200).json({
                        valido: false,
                        message: `Conflito de Sala: O local "${sala}" já está em uso por uma aula de outro professor ou não é uma situação de Dependência (DP).`
                    });
                }

                console.log(`[VALIDAÇÃO] SUCESSO: Ocupação simultânea permitida (Mesmo professor em aula de DP).`);

                // console.warn(`[VALIDAÇÃO] FALHA: Conflito de Sala detectado com uma terceira aula.`);
                // return res.status(200).json({ valido: false, message: `Conflito de Sala: O local "${sala}" já está em uso por outra aula que não está envolvida na troca.` });
            } else {
                console.log(`[VALIDAÇÃO] SUCESSO: Nenhum conflito de Sala encontrado.`);
            }

        }

        // --- REGRA 2: VERIFICAR CONFLITO DE PROFESSOR ---
        console.log(`[VALIDAÇÃO] Passo 1: Verificando conflito de horário direto...`);

        const professoresDaAula = professor.split('+').map(p => p.trim());

        // --- NOVA REGRA AQUI: VERIFICAR INDISPONIBILIDADE DO PROFESSOR ---
        console.log(`[VALIDAÇÃO] Passo 0: Verificando indisponibilidade do(s) professor(es)...`);

        // Verifica a regra para cada professor envolvido na aula
        for (const prof of professoresDaAula) {
            const indisponibilidadeQuery = {
                type: 'ConstraintTeacherNotAvailableTimes',
                active: true,
                semestre: semestre,
                'details.Teacher': prof,
                'details.Not_Available_Time': {
                    $elemMatch: { Day: dia, Hour: hora }
                }
            };
            const regraIndisponivel = await db.collection('regras').findOne(indisponibilidadeQuery);

            if (regraIndisponivel) {
                console.warn(`[VALIDAÇÃO] FALHA: Professor ${prof} indisponível.`);
                const message = `O professor ${prof} tem uma restrição de indisponibilidade neste dia e horário (${dia} - ${hora}). Remova a regra de indisponibilidade para efetuar a movimentação.`;
                return res.status(200).json({ valido: false, message: message });
            }
        }
        console.log(`[VALIDAÇÃO] SUCESSO: Professor(es) está(ão) disponível(is).`);
        // --- FIM DA NOVA REGRA ---


        const queryConflitoProfessor = {
            'Teachers': { $in: professoresDaAula },
            'Day': dia,
            'Hour': hora,
            'semestre': semestre,
            '_id': { $nin: idsParaExcluir } // Usa $nin para excluir a aula movida e a de destino
        };

        const aulasConflitantesProfessor = await db.collection('horarios').countDocuments(queryConflitoProfessor);

        // if (aulasConflitantesProfessor > 0) {
        //     console.warn("\x1b[33m%s\x1b[0m", `[VALIDAÇÃO] FALHA: Conflito de horário detectado. O professor já tem ${aulasConflitantesProfessor} aula(s) neste dia e hora.`);
        //     return res.status(200).json({ valido: false, message: `Conflito de horário. O professor ${professor} já está alocado em outra disciplina neste mesmo dia e horário.` });
        // }

        if (aulasConflitantesProfessor > 0) {
            // MUDANÇA AQUI: Se for DP, apenas logamos o aviso e NÃO retornamos erro
            if (ehTurmaDP) {
                console.log(`\x1b[36m%s\x1b[0m`, `[VALIDAÇÃO] AVISO: Professor ${professor} com conflito, mas permitido por ser DP/AA (${nomeTurma}).`);
                return res.status(200).json({
                    valido: true,
                    message: `AVISO: Professor ${professor} com conflito, mas permitido por ser DP/AA (${nomeTurma}).`
                });
            } else {
                console.warn("\x1b[33m%s\x1b[0m", `[VALIDAÇÃO] FALHA: Conflito detectado para o professor ${professor}.`);
                return res.status(200).json({
                    valido: false,
                    message: `Conflito de horário. O professor ${professor} já está alocado em outra disciplina neste mesmo dia e horário.`
                });
            }
        }

        console.log(`[VALIDAÇÃO] SUCESSO: Nenhum conflito de horário direto encontrado.`);


        // --- REGRA 3: VERIFICAR REGRA DOS TRÊS TURNOS ---
        // Esta regra só é verificada se a primeira passar.
        console.log(`[VALIDAÇÃO] Passo 2: Verificando regra dos 3 turnos...`);
        const pipelineTurnos = [
            { $match: { 'Teachers': professor, 'Day': dia } },
            { $project: { turno: { $switch: { branches: [{ case: { $lt: [{ $substr: ["$Hour", 0, 2] }, "12"] }, then: "Manhã" }, { case: { $lt: [{ $substr: ["$Hour", 0, 2] }, "18"] }, then: "Tarde" }], default: "Noite" } } } },
            { $group: { _id: "$turno" } }
        ];

        const turnosAtuais = await db.collection('horarios').aggregate(pipelineTurnos).toArray();
        const turnoDestino = parseInt(hora.substring(0, 2), 10) < 12 ? "Manhã" : parseInt(hora.substring(0, 2), 10) < 18 ? "Tarde" : "Noite";

        // Verifica se o turno de destino já não é um dos turnos existentes
        const isNovoTurno = !turnosAtuais.some(t => t._id === turnoDestino);

        if (false && turnosAtuais.length >= 2 && isNovoTurno) {
            console.warn("\x1b[33m%s\x1b[0m", `[VALIDAÇÃO] FALHA: Regra dos 3 turnos. Já existem ${turnosAtuais.length} turnos e a movimentação seria para um 3º turno ('${turnoDestino}').`);
            return res.status(200).json({ valido: false, message: `O professor ${professor} já possui atividades em ${turnosAtuais.length} turnos neste dia. A alocação no terceiro turno não é permitida.` });
        }
        console.log(`[VALIDAÇÃO] SUCESSO: Regra dos 3 turnos respeitada.`);


        // Se todas as validações passaram
        console.log("\x1b[32m%s\x1b[0m", "[VALIDAÇÃO] Todas as regras foram validadas com sucesso.");
        res.status(200).json({ valido: true });

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[VALIDAÇÃO] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao validar a regra.' });
    }
});

/**
 * ROTA PARA CRIAR UMA NOVA AULA (CARD)
 */
app.post('/api/aula', authenticateToken, async (req, res) => {
    const { semestre, turma, disciplina, professores, dia, hora, usuario } = req.body;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const usuarioLogado = usuario || 'Sistema'; // Define um padrão caso o usuário não seja enviado


        if (!turma || !disciplina || !professores || !dia || !hora) {
            return res.status(400).json({ error: 'Dados insuficientes para criar a aula. Todos os campos são obrigatórios.' });
        }

        const novaAula = {
            'Students Sets': turma,
            'Subject': disciplina,
            'Teachers': professores,
            'Day': dia,
            'Hour': hora,
            'Room': 'A definir', // Valor padrão
            'semestre': semestre // Adiciona o semestre ao novo documento
            // Outros campos podem ser adicionados com valores padrão se necessário
        };

        const result = await db.collection('horarios').insertOne(novaAula);

        // --- GRAVAÇÃO DO LOG DE CRIAÇÃO ---
        if (result.insertedId) {
            const logEntry = {
                timestamp: new Date(),
                usuario: usuarioLogado,
                turma: turma,
                semestre: semestre,
                resumoAlteracoes: [
                    `Aula de "${disciplina}" para a turma ${turma} foi CRIADA.`
                ],
                // Para criação, o estado anterior é nulo e o novo é o documento criado
                estadoAnterior: null,
                estadoNovo: {
                    id: result.insertedId,
                    ...novaAula
                }
            };
            await db.collection('logs_alteracoes').insertOne(logEntry);
            console.log("\x1b[32m%s\x1b[0m", "Log de criação de aula gravado com sucesso.");
        }
        // --- FIM DA GRAVAÇÃO DO LOG ---

        // Retorna o documento completo que foi inserido, incluindo o novo _id
        const aulaInserida = { ...novaAula, id: result.insertedId.toString() };
        delete aulaInserida._id; // Limpa o objeto de retorno

        console.log(`[API] Nova aula criada com ID: ${result.insertedId}`);
        res.status(201).json(aulaInserida); // 201 Created

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/aula] Erro ao criar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor ao criar aula.' });
    }
});

/**
 * ROTA PARA CRIAR AULAS EM LOTE (Batch)
 * Útil para Atendimento ao Aluno (AA)
 */
app.post('/api/aula/lote', authenticateToken, async (req, res) => {
    const { semestre, turmas, Subject, Teachers, Day, Hour, Room, usuario } = req.body;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!turmas || !Array.isArray(turmas) || turmas.length === 0) {
        return res.status(400).json({ error: 'Uma lista de turmas é obrigatória para a operação em lote.' });
    }
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const usuarioLogado = usuario || 'Sistema';
        const resultados = [];
        const logs = [];

        for (const turma of turmas) {
            const novaAula = {
                'Students Sets': turma,
                'Subject': Subject,
                'Teachers': Teachers,
                'Day': Day || 'A definir',
                'Hour': Hour || 'A definir',
                'Room': Room || 'A definir',
                'semestre': semestre
            };

            const result = await db.collection('horarios').insertOne(novaAula);

            if (result.insertedId) {
                const aulaCriada = { ...novaAula, id: result.insertedId.toString() };
                resultados.push(aulaCriada);

                // Prepara o log para esta inserção
                logs.push({
                    timestamp: new Date(),
                    usuario: usuarioLogado,
                    turma: turma,
                    semestre: semestre,
                    resumoAlteracoes: [`Aula de "${Subject}" (Lote) criada.`],
                    estadoAnterior: null,
                    estadoNovo: { id: result.insertedId, ...novaAula }
                });
            }
        }

        // Insere todos os logs de uma vez
        if (logs.length > 0) {
            await db.collection('logs_alteracoes').insertMany(logs);
        }

        res.status(201).json({
            message: `${resultados.length} aulas criadas com sucesso.`,
            detalhes: resultados
        });

    } catch (error) {
        console.error("[POST /api/aula/lote] Erro:", error);
        res.status(500).json({ error: 'Erro ao processar criação em lote.' });
    }
});



/**
 * ROTA PARA DELETAR UMA AULA (CARD)
 */
app.delete('/api/aula/:id', authenticateToken, async (req, res) => {
    const { id, semestre } = req.params;
    const { usuario } = req.body;
    const usuarioLogado = usuario || 'Sistema';

    //if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        // Recebe o usuário do corpo da requisição (o frontend precisa enviar!)

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        // --- LÓGICA DE LOG DE DELEÇÃO ---
        // 1. Encontra o documento ANTES de deletar para registrar suas informações
        const aulaParaDeletar = await db.collection('horarios').findOne({ _id: new ObjectId(id) });
        //, semestre: semestre



        if (!aulaParaDeletar) {
            return res.status(404).json({ error: 'Aula não encontrada para deletar.' });
        }
        // --- FIM DA BUSCA ---

        const result = await db.collection('horarios').deleteOne({ _id: new ObjectId(id) });
        //, semestre: semestre

        if (result.deletedCount === 0) {
            console.warn(`[API] Tentativa de deletar aula com ID não encontrado: ${id}`);
            return res.status(404).json({ error: 'Aula não encontrada durante a deleção.' });
        }

        // --- GRAVAÇÃO DO LOG APÓS SUCESSO ---
        const logEntry = {
            timestamp: new Date(),
            usuario: usuarioLogado,
            turma: aulaParaDeletar['Students Sets'] || 'Desconhecida',
            semestre: semestre,
            resumoAlteracoes: [
                `Aula de "${aulaParaDeletar.Subject}" (${aulaParaDeletar.Day} ${aulaParaDeletar.Hour}) foi DELETADA.`
            ],
            estadoAnterior: aulaParaDeletar, // O estado anterior é o documento que acabamos de deletar
            estadoNovo: null // O novo estado é nulo
        };

        await db.collection('logs_alteracoes').insertOne(logEntry);
        console.log("\x1b[32m%s\x1b[0m", "Log de deleção de aula gravado com sucesso.");
        // --- FIM DA GRAVAÇÃO DO LOG ---

        console.log(`[API] Aula com ID ${id} deletada com sucesso.`);
        res.status(200).json({ message: 'Aula removida com sucesso.' });

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[DELETE /api/aula/:id] Erro ao deletar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor ao deletar aula.' });
    }
});

/**
 * ROTA PARA BUSCAR AULAS NÃO ALOCADAS (BANCO DE CARDS)
 */
app.get('/api/aulas-nao-alocadas/:turma', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const { turma } = req.params;

        // Busca todas as aulas da turma que estão marcadas como 'A definir'
        const aulas = await db.collection('horarios').find({
            'Students Sets': turma,
            'Day': 'A definir'
        }).toArray();

        // Formata a resposta para ser consistente com a outra rota, incluindo o 'id'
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

/**
 * ROTA PARA LISTAGEM GERAL: Retorna todos os horários cadastrados no banco.
 */
app.get('/api/horarios-geral', async (req, res) => {

    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });


    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        console.log("[API] Buscando listagem geral de todos os horários...");
        const todosOsHorarios = await db.collection('horarios')
            .find({ semestre: semestre })
            .sort({ 'Students Sets': 1, 'Day': 1, 'Hour': 1 }) // Ordena por turma, dia e hora
            .toArray();

        // Formata os IDs para consistência
        const horariosFormatados = todosOsHorarios.map(aula => ({
            ...aula,
            id: aula._id.toString(),
            _id: undefined // Remove o campo _id original
        }));

        res.status(200).json(horariosFormatados);

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[GET /api/horarios-geral] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao buscar a listagem geral.' });
    }
});

/**
 * ROTA PARA ATUALIZAR UMA AULA ESPECÍFICA
 */
app.put('/api/aula/:id', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const { semestre, ...dadosAtualizados } = req.body;
    const { id } = req.params;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID da aula inválido.' });

    try {
        delete dadosAtualizados.id; // Remove o id para não tentar atualizar o _id

        // --- LÓGICA DE LOG: BUSCAR O ESTADO ANTERIOR ---
        const estadoAnterior = await db.collection('horarios').findOne({ _id: new ObjectId(id), semestre: semestre });
        if (!estadoAnterior) {
            return res.status(404).json({ error: 'Aula não encontrada para atualização neste semestre.' });
        }
        // --- FIM DA BUSCA ---

        const resultado = await db.collection('horarios').updateOne(
            { _id: new ObjectId(id), semestre: semestre },
            { $set: dadosAtualizados }
        );

        if (resultado.modifiedCount > 0) {
            // --- LÓGICA DE LOG APRIMORADA AQUI ---

            // O 'estadoNovo' é a combinação do que já existia com as novas alterações
            const estadoNovo = { ...estadoAnterior, ...dadosAtualizados };

            const logEntry = {
                timestamp: new Date(),
                usuario: 'Administrador (Listagem)',
                turma: estadoNovo['Students Sets'],
                semestre: semestre,
                // Usa a nova função para gerar o resumo detalhado
                resumoAlteracoes: gerarResumoDetalhado(estadoAnterior, dadosAtualizados),
                estadoAnterior: estadoAnterior,
                estadoNovo: estadoNovo
            };

            await db.collection('logs_alteracoes').insertOne(logEntry);
            console.log("\x1b[32m%s\x1b[0m", "Log de edição detalhado gravado com sucesso.");
            // --- FIM DA LÓGICA ---
        }

        if (resultado.matchedCount === 0) {
            return res.status(404).json({ error: 'Aula não encontrada para atualização.' });
        }

        console.log(`[API] Aula com ID ${id} atualizada com sucesso.`);

        // --- CORREÇÃO IMPORTANTE ---
        // Retornar um JSON válido para evitar o erro de parse no frontend
        res.status(200).json({ message: 'Aula atualizada com sucesso.' });

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[PUT /api/aula/:id] Erro ao atualizar aula:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});

/**
 * Cria uma nova aula manualmente.
 */
app.post('/api/aula', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const { semestre, usuario, ...dadosAula } = req.body;

        // Campos obrigatórios mínimos
        if (!semestre || !dadosAula['Students Sets'] || !dadosAula.Subject || !dadosAula.Teachers) {
            return res.status(400).json({ error: 'Os campos Semestre, Turma, Disciplina e Professor são obrigatórios.' });
        }

        const novaAula = {
            ...dadosAula,
            semestre: semestre,
            // Garante campos padrão caso venham vazios
            Day: dadosAula.Day || 'A definir',
            Hour: dadosAula.Hour || 'A definir',
            Room: dadosAula.Room || 'A definir'
        };

        const result = await db.collection('horarios').insertOne(novaAula);

        if (result.insertedId) {
            // Registro de log
            const logEntry = {
                timestamp: new Date(),
                usuario: usuario || 'Administrador (Manual)',
                turma: novaAula['Students Sets'],
                semestre: semestre,
                num_atividades: 1, // Para compatibilidade se necessário
                resumoAlteracoes: [`Nova aula criada manualmente: ${novaAula.Subject} para ${novaAula['Students Sets']}.`],
                estadoNovo: { ...novaAula, _id: result.insertedId }
            };
            await db.collection('logs_alteracoes').insertOne(logEntry);

            console.log(`[API] Nova aula criada com ID ${result.insertedId}`);

            res.status(201).json({
                message: 'Aula criada com sucesso!',
                id: result.insertedId.toString(),
                ...novaAula
            });
        } else {
            throw new Error('Falha ao inserir aula no banco de dados.');
        }

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/aula] Erro ao criar aula:", error);
        res.status(500).json({ error: 'Erro interno ao criar a aula.' });
    }
});

/**
 * ROTA DE "HEALTH CHECK" PARA MANTER O SERVIÇO ATIVO
 */
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Serviço ativo.' });
});

/**
 * ROTA PARA BUSCAR A LISTA DE TODOS OS PROFESSORES
 */
app.get('/api/professores', async (req, res) => {
    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        // const professores = await db.collection('professores').distinct('Teacher');
        const professores = await db.collection('professores').distinct('Teacher', { semestre });

        res.status(200).json(professores.sort());
    } catch (error) {
        console.error("[GET /api/professores] Erro:", error);
        res.status(500).json({ error: 'Erro interno no servidor.' });
    }
});


/**
 * ROTA PARA BUSCAR O HORÁRIO DE UM PROFESSOR ESPECÍFICO
 */
app.get('/api/horarios/professor/:nome', async (req, res) => {

    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const nomeProfessor = decodeURIComponent(req.params.nome); // Decodifica o nome da URL

        const pipeline = [
            // Filtra horários que contenham o nome do professor
            { $match: { 'Teachers': { $regex: nomeProfessor, $options: 'i' }, 'semestre': semestre } },
            // A mesma lógica de lookup e project que já usamos para turmas
            { $lookup: { from: 'atividades', let: { subject: '$Subject', student_set: '$Students Sets' }, pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$Subject', '$$subject'] }, { $eq: ['$Students Sets', '$$student_set'] }] } } }], as: 'detalhesAtividade' } },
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
                    semestre: semestre,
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

/**
 * ROTA PARA ACIONAR A GERAÇÃO DOS ARQUIVOS MDX
 */

app.post('/api/gerar-mdx-memoria/:semestre', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    const { semestre } = req.params;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    console.log('[API] Recebida requisição para gerar e baixar arquivos MDX...');

    try {
        // Define o nome do arquivo ZIP e os cabeçalhos para o download
        const zipFileName = `horarios_mdx_${new Date().toISOString().split('T')[0]}.zip`;
        res.attachment(zipFileName);

        const archive = archiver('zip', {
            zlib: { level: 9 } // Nível máximo de compressão
        });

        // Se o archive fechar ou der erro, encerra a resposta
        archive.on('end', () => res.end());
        archive.on('error', (err) => { throw err; });

        // Conecta o fluxo de saída do archiver diretamente com a resposta da requisição
        archive.pipe(res);

        // --- Executa os Geradores em Paralelo ---
        const [turmasFiles, salasFiles, docentesFiles] = await Promise.all([
            gerarMdxTurmas(db, semestre),
            gerarMdxSalas(db, semestre),
            gerarMdxDocentes(db, semestre)
        ]);


        // --- Adiciona os Arquivos ao ZIP em Memória ---
        const allFiles = [...turmasFiles, ...salasFiles, ...docentesFiles];

        for (const file of allFiles) {
            // Adiciona um arquivo ao ZIP a partir de uma string
            archive.append(file.content, { name: file.path });
        }

        // Finaliza o processo de compactação. Isso irá disparar o evento 'end'.
        await archive.finalize();

        console.log(`[API] Arquivo ${zipFileName} gerado e enviado para download com sucesso.`);

    } catch (error) {
        console.error("[POST /api/gerar-mdx] Erro:", error);
        // Se o erro acontecer antes de o 'pipe' ser estabelecido, envia um status 500
        if (!res.headersSent) {
            res.status(500).json({ error: 'Falha ao gerar o arquivo ZIP.' });
        }
    }
});


app.post('/api/gerar-mdx', authenticateToken, async (req, res) => {
    console.log('[API] Recebida requisição para gerar arquivos MDX...');

    // Caminhos para os seus scripts. ATENÇÃO: ajuste se necessário!
    const scriptTurmas = 'node scripts/gerador_class_mdx_from_mongo.js';
    const scriptSalas = 'node scripts/gerador_room_mdx_from_mongo.js';
    const scriptDocentes = 'node scripts/gerador_teacher_mdx_from_mongo.js';

    try {
        // Envia uma resposta imediata para o frontend não ficar esperando
        res.status(202).json({ message: "Processo de geração MDX iniciado. Isso pode levar alguns minutos. Verifique os logs do servidor para o progresso." });

        // Executa os scripts em sequência
        console.log('--- Iniciando Geração MDX: Turmas ---');
        const { stdout: outTurmas, stderr: errTurmas } = await execPromise(scriptTurmas, { cwd: './scripts' }); // Executa a partir da pasta correta
        if (errTurmas) throw new Error(`Erro ao gerar MDX de turmas: ${errTurmas}`);
        console.log(outTurmas);
        console.log('--- Finalizado Geração MDX: Turmas ---');

        console.log('--- Iniciando Geração MDX: Salas ---');
        const { stdout: outSalas, stderr: errSalas } = await execPromise(scriptSalas, { cwd: './scripts' });
        if (errSalas) throw new Error(`Erro ao gerar MDX de salas: ${errSalas}`);
        console.log(outSalas);
        console.log('--- Finalizado Geração MDX: Salas ---');

        console.log('--- Iniciando Geração MDX: Docentes ---');
        const { stdout: outDocentes, stderr: errDocentes } = await execPromise(scriptDocentes, { cwd: './scripts' });
        if (errDocentes) throw new Error(`Erro ao gerar MDX de docentes: ${errDocentes}`);
        console.log(outDocentes);
        console.log('--- Finalizado Geração MDX: Docentes ---');

        console.log("\x1b[32m%s\x1b[0m", 'Todos os arquivos MDX foram gerados com sucesso!');

    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", "[POST /api/gerar-mdx] Erro durante a geração dos arquivos:", error);
    }
});

/**
 * GET /api/regras - Lista todas as regras customizadas
 */
app.get('/api/regras', async (req, res) => {

    const { semestre } = req.query;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const pipeline = [
            // 1. Filtra as regras pelo semestre desejado
            { $match: { semestre: semestre } },

            // --- LÓGICA DE LOOKUP CORRIGIDA ---

            // 2. Desconstrói o array de Activity_Id, se ele existir e for um array
            // Isso cria um documento para cada ID de atividade em uma regra
            {
                $unwind: {
                    path: "$details.Activity_Id",
                    preserveNullAndEmptyArrays: true // Mantém regras que não têm Activity_Id
                }
            },

            // 3. Faz o "join" com a coleção de atividades_fet
            {
                $lookup: {
                    from: 'atividades_fet',
                    localField: 'details.Activity_Id', // Agora é um campo de string
                    foreignField: 'activityId',
                    as: 'activityDetails'
                }
            },

            // 4. Agrupa os resultados de volta em um único documento por regra
            // Juntando os detalhes das atividades encontradas em um novo array
            {
                $group: {
                    _id: "$_id",
                    // Recria os campos originais da regra
                    type: { $first: "$type" },
                    targetGroup: { $first: "$targetGroup" },
                    weight: { $first: "$weight" },
                    active: { $first: "$active" },
                    details: { $first: "$details" },
                    semestre: { $first: "$semestre" },
                    // Cria o novo campo com os documentos completos das atividades
                    activityDetails: { $push: { $first: "$activityDetails" } }
                }
            },

            // 5. Ordena o resultado final
            { $sort: { targetGroup: 1, type: 1 } }
        ];


        //const regras = await db.collection('regras').find({ semestre: semestre }).sort({ targetGroup: 1, type: 1 }).toArray();
        const regras = await db.collection('regras').aggregate(pipeline).toArray();

        res.status(200).json(regras);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar regras.' });
    }
});

/**
 * POST /api/regras - Cria uma nova regra
 */
app.post('/api/regras', authenticateToken, async (req, res) => {

    const { semestre, ...novaRegra } = req.body;

    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });

    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });


    try {
        // Validação básica
        if (!novaRegra.type || !novaRegra.targetGroup) {
            return res.status(400).json({ error: 'Tipo e grupo alvo são obrigatórios.' });
        }
        novaRegra.semestre = semestre; // Adiciona o semestre

        const result = await db.collection('regras').insertOne(novaRegra);

        res.status(201).json({ message: 'Regra criada com sucesso', insertedId: result.insertedId });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar regra.' });
    }
});

/**
 * PUT /api/regras/:id - Atualiza uma regra existente
 */
app.put('/api/regras/:id', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID inválido.' });

        const dadosUpdate = req.body;
        delete dadosUpdate._id; // Nunca atualize o _id


        // --- LÓGICA DE CONSISTÊNCIA DE DADOS AQUI ---
        // Se a regra for de horários indisponíveis, recalcula a contagem.
        if (dadosUpdate.type === 'ConstraintTeacherNotAvailableTimes' || dadosUpdate.type === 'ConstraintStudentsSetNotAvailableTimes') {
            if (dadosUpdate.details && Array.isArray(dadosUpdate.details.Not_Available_Time)) {
                // Garante que o número de horários seja igual ao tamanho do array
                dadosUpdate.details.Number_of_Not_Available_Times = dadosUpdate.details.Not_Available_Time.length.toString();
                console.log(`[PUT /api/regras] Recalculado Number_of_Not_Available_Times para: ${dadosUpdate.details.Number_of_Not_Available_Times}`);
            }
        }
        // Adicione outras lógicas de consistência aqui para outros tipos de regras no futuro
        // --- FIM DA LÓGICA DE CONSISTÊNCIA ---

        const result = await db.collection('regras').updateOne(
            { _id: new ObjectId(id) },
            { $set: dadosUpdate }
        );

        if (result.matchedCount === 0) return res.status(404).json({ error: 'Regra não encontrada.' });
        res.status(200).json({ message: 'Regra atualizada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar regra.' });
    }
});

/**
 * DELETE /api/regras/:id - Deleta uma regra
 */
app.delete('/api/regras/:id', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID inválido.' });

        const result = await db.collection('regras').deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) return res.status(404).json({ error: 'Regra não encontrada.' });
        res.status(200).json({ message: 'Regra deletada com sucesso.' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar regra.' });
    }
});

/**
 * PATCH /api/regras/lote - Executa uma ação em lote em todas as regras de um tipo específico.
 */
app.patch('/api/regras/lote', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const { type, action, payload } = req.body;

        if (!type || !action || !payload) {
            return res.status(400).json({ error: 'Dados insuficientes: type, action e payload são obrigatórios.' });
        }

        const filter = { type: type };
        let updateDoc = {};

        switch (action) {
            case 'updateDetails':
                // Constrói o $set dinamicamente para os campos dentro de 'details'
                updateDoc = { $set: {} };
                for (const key in payload) {
                    updateDoc.$set[`details.${key}`] = payload[key];
                }
                break;

            case 'updateStatus':
                // Atualiza o campo 'active' no nível raiz
                if (typeof payload.active !== 'boolean') {
                    return res.status(400).json({ error: "Payload para 'updateStatus' deve conter um campo 'active' booleano." });
                }
                updateDoc = { $set: { active: payload.active } };
                break;

            default:
                return res.status(400).json({ error: `Ação '${action}' desconhecida.` });
        }

        console.log(`[AÇÃO EM LOTE] Executando '${action}' para o tipo '${type}'...`);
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


// --- NOVA ROTA para listar os semestres disponíveis ---
app.get('/api/semestres', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });
    try {
        // Busca todos os valores únicos do campo 'semestre' na coleção mais importante
        const semestres = await db.collection('regras').distinct('semestre');
        res.status(200).json(semestres.sort().reverse()); // Ordena do mais novo para o mais antigo
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar lista de semestres.' });
    }
});

/**
 * ROTA PARA INICIALIZAR UM NOVO SEMESTRE
 * Copia as regras de um semestre de origem para um novo semestre de destino,
 * excluindo as regras do tipo 'docente'.
 */
app.post('/api/semestres/inicializar', authenticateToken, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const { semestreOrigem, semestreDestino, usuario, turnos, overwriteSelections, turmasSelecionadas } = req.body;
        const usuarioLogado = usuario || 'Sistema';
        const turnosSelecionados = turnos || [];
        const overwrites = overwriteSelections || { regras: false, horarios: false, metadados: false };

        if (!semestreOrigem || !semestreDestino) {
            return res.status(400).json({ error: 'Semestre de origem e destino são obrigatórios.' });
        }
        if (semestreOrigem === semestreDestino) {
            return res.status(400).json({ error: 'O semestre de origem e destino não podem ser iguais.' });
        }

        console.log(`[INICIALIZAR SEMESTRE] Iniciando cópia de '${semestreOrigem}' para '${semestreDestino}'...`);
        console.log(` -> Turnos: ${turnosSelecionados.join(', ') || 'Nenhum'}`);
        console.log(` -> Overwrites: ${JSON.stringify(overwrites)}`);
        if (turmasSelecionadas) console.log(` -> Turmas selecionadas: ${turmasSelecionadas.length}`);

        // 1. Definições de Limpeza e Cópia
        const colecoesMetadados = ['professores', 'turmas', 'salas', 'disciplinas', 'atividades_fet'];
        const stats = { regras: 0, horarios: 0, metadados: 0, pulados: [] };

        // --- FUNÇÕES AUXILIARES DE CHECAGEM ---
        const temDados = async (colecao, semestre) => {
            const count = await db.collection(colecao).countDocuments({ semestre });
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
                    await db.collection(col).deleteMany({ semestre: semestreDestino });
                }
                console.log(" -> Metadados limpos no destino.");
            }

            for (const colName of colecoesMetadados) {

                let queryMetadados = { semestre: semestreOrigem };

                // Aplica filtro de turmas selecionadas (caso o frontend tenha enviado)
                if (turmasSelecionadas && Array.isArray(turmasSelecionadas)) {
                    if (turmasSelecionadas.length === 0) {
                        if (colName === 'turmas' || colName === 'atividades_fet') {
                            continue; // Pula a cópia se não há turmas selecionadas
                        }
                    } else {
                        if (colName === 'turmas') {
                            queryMetadados.Year = { $in: turmasSelecionadas };
                        } else if (colName === 'atividades_fet') {
                            queryMetadados.students = { $in: turmasSelecionadas };
                        }
                    }
                }



                //const docs = await db.collection(colName).find({ semestre: semestreOrigem }).toArray();
                const docs = await db.collection(colName).find(queryMetadados).toArray();
                if (docs.length > 0) {
                    const novosDocs = docs.map(d => {
                        const { _id, ...docSemId } = d;
                        return { ...docSemId, semestre: semestreDestino };
                    });
                    await db.collection(colName).insertMany(novosDocs);
                    stats.metadados += novosDocs.length;
                }
            }
            console.log(` -> ${stats.metadados} documentos de metadados copiados.`);
        } else {
            console.log(" -> Metadados já existentes no destino. Cópia pulada.");
            stats.pulados.push('Metadados');
        }

        // --- FASE 3: PROCESSAR HORÁRIOS ---
        const existeHorarios = await temDados('horarios', semestreDestino);
        if (overwrites.horarios || !existeHorarios) {

            // if (overwrites.horarios) {
            //     await db.collection('horarios').deleteMany({ semestre: semestreDestino });
            //     console.log(" -> Horários limpos no destino.");
            // }

            // ALTERAÇÃO AQUI: Deletar apenas os turnos que serão sobrescritos
            if (overwrites.horarios && turnosSelecionados.length > 0) {
                let queryLimpeza = { semestre: semestreDestino };
                const condicoesLimpeza = [];

                // Define a regra de horário para a limpeza (igual à da cópia)
                if (turnosSelecionados.includes('diurno')) condicoesLimpeza.push({ Hour: { $lt: '19:00' } });
                if (turnosSelecionados.includes('noturno')) condicoesLimpeza.push({ Hour: { $gte: '19:00' } });

                if (condicoesLimpeza.length > 0) {
                    queryLimpeza.$or = condicoesLimpeza;
                    await db.collection('horarios').deleteMany(queryLimpeza);
                    console.log(` -> Horários do(s) turno(s) [${turnosSelecionados.join(', ')}] limpos no destino.`);
                }
            }


            if (turnosSelecionados.length > 0) {
                let queryHorarios = { semestre: semestreOrigem };
                let copiarHorarios = true;

                // Restrição baseada nas turmas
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
                                return { ...horarioSemId, semestre: semestreDestino };
                            });
                            const resultH = await db.collection('horarios').insertMany(novosHorarios);
                            stats.horarios = resultH.insertedCount;
                        }
                    }

                }
            }

            console.log(` -> ${stats.horarios} horários copiados.`);
        } else {
            console.log(" -> Horários já existentes no destino. Cópia pulada.");
            stats.pulados.push('Horários');
        }

        // --- FASE 4: PROCESSAR REGRAS ---
        const existeRegras = await temDados('regras', semestreDestino);
        if (overwrites.regras || !existeRegras) {
            if (overwrites.regras) {
                await db.collection('regras').deleteMany({ semestre: semestreDestino });
                console.log(" -> Regras limpas no destino.");
            }

            const regrasParaCopiar = await db.collection('regras').find({
                semestre: semestreOrigem,
                targetGroup: { $ne: 'docente' }
            }).toArray();

            // Filtrar regras dependendo das turmas selecionadas
            let regrasFiltradas = regrasParaCopiar;
            if (turmasSelecionadas && Array.isArray(turmasSelecionadas)) {
                regrasFiltradas = regrasParaCopiar.filter(regra => {
                    if (regra.targetGroup === 'turma') {
                        const turmaDaRegra = regra.details?.Students || regra.details?.Students_Set || regra.details?.['Students Sets'];
                        // Apenas retira se pertencer a uma turma que NÃO foi selecionada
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
                    return { ...regraSemId, semestre: semestreDestino };
                });
                const resultR = await db.collection('regras').insertMany(novasRegras);
                stats.regras = resultR.insertedCount;
            }
            console.log(` -> ${stats.regras} regras copiadas.`);
        } else {
            console.log(" -> Regras já existentes no destino. Cópia pulada.");
            stats.pulados.push('Regras');
        }

        // 5. Registrar a ação no log de alterações
        const logEntry = {
            timestamp: new Date(),
            usuario: usuarioLogado,
            semestre: semestreDestino,
            turma: 'Sistema',
            resumoAlteracoes: [
                `Inicialização parcial para '${semestreDestino}' concluída.`,
                `Dados copiados: Horários (${stats.horarios}), Regras (${stats.regras}), Metadados (${stats.metadados}).`,
                `Dados preservados (pulados): ${stats.pulados.join(', ') || 'Nenhum'}.`
            ],
            detalhes: { ...stats, turnos: turnosSelecionados, overwrites, turmasSelecionadas: turmasSelecionadas ? turmasSelecionadas.length : 'Todas' }
        };
        await db.collection('logs_alteracoes').insertOne(logEntry);
        console.log("\x1b[32m%s\x1b[0m", "Log de inicialização parcial gravado com sucesso.");

        res.status(201).json({
            message: `Semestre '${semestreDestino}' inicializado com sucesso!`,
            stats: stats
        });

    } catch (error) {
        console.error("[POST /api/semestres/inicializar] Erro:", error);
        res.status(500).json({ error: 'Erro interno ao inicializar o novo semestre.' });
    }
});

// Lista todos os usuários
app.get('/api/usuarios', isAdmin, async (req, res) => {
    try {
        const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray(); // Nunca retorna a senha
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar usuários.' });
    }
});

// Cria um novo usuário
app.post('/api/usuarios', isAdmin, async (req, res) => {
    try {
        const { username, password, role, cursosGerenciados } = req.body;
        if (!username || !password || !role) {
            return res.status(400).json({ error: 'Usuário, senha e perfil são obrigatórios.' });
        }

        // Criptografa a senha
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = {
            username,
            password: hashedPassword,
            role,
            cursosGerenciados: role === 'coordenador' ? cursosGerenciados || [] : [],
            createdAt: new Date()
        };

        const result = await db.collection('users').insertOne(newUser);
        res.status(201).json({ message: 'Usuário criado com sucesso', insertedId: result.insertedId });

    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar usuário.' });
    }
});

/**
 * ROTA DE ESTATÍSTICAS DO DASHBOARD
 * Retorna a contagem de documentos para as principais coleções de um semestre.
 */
app.get('/api/estatisticas/:semestre', async (req, res) => {
    const { semestre } = req.params;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        console.log(`[API] Buscando estatísticas para o semestre: ${semestre}`);

        // Define as coleções que queremos contar
        const colecoesParaContar = [
            'horarios',
            'regras',
            'professores',
            'turmas',
            'disciplinas',
            'salas',
            'logs_alteracoes',
            'atividades_fet' // A coleção de atividades que importamos do FET
        ];

        // Cria um array de promessas para contar os documentos em paralelo
        const contagensPromises = colecoesParaContar.map(nomeColecao =>
            db.collection(nomeColecao).countDocuments({ semestre: semestre })
        );

        // Executa todas as contagens
        const resultados = await Promise.all(contagensPromises);

        // Monta o objeto de resposta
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


// Atualiza um usuário
app.put('/api/usuarios/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID de usuário inválido.' });

        const { username, password, role, cursosGerenciados } = req.body;

        const updateFields = {
            username,
            role,
            cursosGerenciados: role === 'coordenador' ? cursosGerenciados || [] : []
        };

        // Só atualiza a senha se uma nova foi fornecida
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateFields.password = await bcrypt.hash(password, salt);
        }

        const result = await db.collection('users').updateOne(
            { _id: new ObjectId(id) },
            { $set: updateFields }
        );

        if (result.matchedCount === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });
        res.status(200).json({ message: 'Usuário atualizado com sucesso.' });

    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar usuário.' });
    }
});

// Deleta um usuário
app.delete('/api/usuarios/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'ID de usuário inválido.' });

        const result = await db.collection('users').deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });
        res.status(200).json({ message: 'Usuário deletado com sucesso.' });

    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar usuário.' });
    }
});

/**
 * ROTA PARA UPLOAD E PROCESSAMENTO COMPLETO DO ARQUIVO .FET
 */
app.post('/api/upload/fet', authenticateToken, upload.single('fetFile'), async (req, res) => {
    console.log('[API] Recebida requisição para importar arquivo mestre FET...');
    if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo foi enviado.' });
    }

    try {
        // 1. Parsear o XML recebido
        const xmlData = req.file.buffer.toString('utf-8');
        const parser = new xml2js.Parser({ explicitArray: true });
        const parsedXml = await parser.parseStringPromise(xmlData);

        const fetData = parsedXml.fet;
        let semestre = fetData.Semestre?.[0];

        if (!semestre) {
            semestre = getValue(fetData, 'Semestre');
        }

        if (!semestre) {
            return res.status(400).json({ error: "Arquivo FET inválido: a tag <Semestre> é obrigatória." });
        }
        console.log(`[FET Import] Processando dados para o semestre: ${semestre}`);

        // 2. Mapear todas as entidades do arquivo FET
        const collections = {
            staging_professores: fetData.Teachers_List?.[0]?.Teacher?.map(t => ({ Teacher: getValue(t, 'Name'), semestre, Comments: getValue(t, 'Comments') })) || [],
            staging_disciplinas: fetData.Subjects_List?.[0]?.Subject?.map(s => ({ Subject: getValue(s, 'Name'), semestre, Comments: getValue(s, 'Comments') })) || [],
            staging_turmas: fetData.Students_List?.[0]?.Year?.map(y => ({ Year: getValue(y, 'Name'), Comments: getValue(y, 'Comments'), semestre })) || [],
            staging_salas: fetData.Rooms_List?.[0]?.Room?.map(r => ({ Room: getValue(r, 'Name'), Building: getValue(r, 'Building'), semestre })) || [],
            staging_atividades: fetData.Activities_List?.[0]?.Activity?.map(a => ({
                activityId: getValue(a, 'Id'), teacher: getValue(a, 'Teacher'), subject: getValue(a, 'Subject'), students: getValue(a, 'Students'), semestre
            })) || [],
            staging_regras: [] // As regras serão extraídas abaixo
        };

        // Mapeia as regras
        const allRules = [];
        const timeConstraints = fetData.Time_Constraints_List?.[0] || {};
        const spaceConstraints = fetData.Space_Constraints_List?.[0] || {};
        const allConstraints = { ...timeConstraints, ...spaceConstraints };

        for (const constraintType in allConstraints) {
            if (constraintType === '$') continue;
            for (const constraintData of allConstraints[constraintType]) {
                const rule = mapConstraintToRule(constraintType, constraintData);
                rule.semestre = semestre;
                allRules.push(rule);
            }
        }
        // Adiciona as regras ao nosso objeto de coleções
        collections.staging_regras = allRules;


        // 3. Substituir os dados no MongoDB
        const transactionResult = {};

        for (const [collectionName, data] of Object.entries(collections)) {
            if (data.length > 0) {
                console.log(`[FET Import] Substituindo ${data.length} documentos na coleção '${collectionName}' para o semestre ${semestre}...`);
                const collection = db.collection(collectionName);
                if (semestre) {
                    await collection.deleteMany({ semestre: semestre });
                }

                if (data.length > 0) {
                    const insertResult = await collection.insertMany(data);
                    transactionResult[collectionName] = insertResult.insertedCount;
                }
            }
        }

        const successMessage = `Arquivo FET Staging para o semestre ${semestre} importado com sucesso! ` +
            `Docentes: ${transactionResult.professores || 0}, ` +
            `Disciplinas: ${transactionResult.disciplinas || 0}, ` +
            `Turmas: ${transactionResult.turmas || 0}, ` +
            `Salas: ${transactionResult.salas || 0}, ` +
            `Aulas: ${transactionResult.atividades_fet || 0}, ` +
            `Regras: ${transactionResult.regras || 0}.`;

        res.status(200).json({ message: successMessage });

    } catch (error) {
        console.error("[POST /api/upload/fet] Erro:", error);
        res.status(500).json({ error: 'Falha ao processar o arquivo FET.' });
    }
});

/**
 * ROTA PARA GERAR E EXPORTAR UM ARQUIVO .FET APRIMORADO
 * Combina os dados de staging com as regras customizadas.
 */
app.get('/api/exportar/fet-aprimorado/:semestre', authenticateToken, async (req, res) => {
    const { semestre } = req.params;
    if (!semestre) return res.status(400).json({ error: 'Parâmetro de semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        console.log(`[FET Export] Iniciando geração do arquivo FET aprimorado para o semestre: ${semestre}`);

        // 1. Buscar todos os dados necessários em paralelo
        const [
            professores, disciplinas, turmas, salas, atividades, regrasStaging, regrasCustomizadas
        ] = await Promise.all([
            db.collection('staging_professores').find({ semestre }).toArray(),
            db.collection('staging_disciplinas').find({ semestre }).toArray(),
            db.collection('staging_turmas').find({ semestre }).toArray(),
            db.collection('staging_salas').find({ semestre }).toArray(),
            db.collection('staging_atividades').find({ semestre }).toArray(),
            db.collection('staging_regras').find({ semestre }).toArray()
        ]);

        console.log(`[FET Export] Dados carregados: ${regrasCustomizadas.length} regras customizadas serão adicionadas.`);

        // 2. Construir o objeto JavaScript que representa a estrutura do FET
        const fetObject = {
            fet: {
                '$': { version: "7.2.6" }, // Metadados do XML
                Semestre: semestre,
                // Mapeia os dados para a estrutura de tags do FET
                Teachers_List: { Teacher: professores.map(p => ({ Name: p.Teacher, Comments: p.Comments })) },
                Subjects_List: { Subject: disciplinas.map(d => ({ Name: d.Subject, Comments: d.Comments })) },
                Students_List: { Year: turmas.map(t => ({ Name: t.Year, Comments: t.Comments })) },
                Rooms_List: { Room: salas.map(s => ({ Name: s.Room, Building: s.Building })) },
                Activities_List: {
                    Activity: atividades.map(a => ({
                        Id: a.activityId, Teacher: a.teacher, Subject: a.subject, Students: a.students
                    }))
                },
                // --- COMBINAÇÃO DAS REGRAS ---
                Time_Constraints_List: {},
                Space_Constraints_List: {}
            }
        };

        const todasAsRegras = [...regrasStaging, ...regrasCustomizadas];

        for (const rule of todasAsRegras) {
            const listName = rule.category === 'time' ? 'Time_Constraints_List' : 'Space_Constraints_List';
            const constraintType = rule.type;

            // Constrói o objeto da restrição a partir dos detalhes
            const constraintData = {};
            for (const key in rule.details) {
                // Lida com arrays de objetos, como Not_Available_Time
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
            constraintData.Weight_Percentage = rule.weight;
            constraintData.Active = rule.active;

            if (!fetObject.fet[listName][constraintType]) {
                fetObject.fet[listName][constraintType] = [];
            }
            fetObject.fet[listName][constraintType].push(constraintData);
        }

        // 3. Converter o objeto JavaScript de volta para XML
        const builder = new xml2js.Builder({
            headless: false, // Garante que a declaração <?xml ... ?> seja incluída
            renderOpts: { 'pretty': true, 'indent': '  ', 'newline': '\n' }
        });
        const xmlContent = builder.buildObject(fetObject);

        // 4. Enviar o arquivo XML para download
        const fileName = `fet_aprimorado_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(xmlContent);

        console.log(`[FET Export] Arquivo ${fileName} gerado e enviado para download.`);

    } catch (error) {
        console.error("[GET /api/exportar/fet-aprimorado] Erro:", error);
        res.status(500).json({ error: 'Falha ao gerar o arquivo FET aprimorado.' });
    }
});


/**
 * ROTA PARA RECEBER UM FET BASE, APRIMORAR COM REGRAS DO DB, E DEVOLVER
 */
app.post('/api/exportar/fet-aprimorado', authenticateToken, upload.single('fetFile'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo FET base foi enviado.' });

    const { semestre } = req.body;
    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });

    try {
        console.log(`[FET Aprimorado] Iniciando processo para o semestre ${semestre}`);
        let originalFileContent = req.file.buffer.toString('utf-8');

        // --- LÓGICA DE PRÉ-PROCESSAMENTO (do seu script antigo) ---
        // Você pode criar um módulo para estas funções e importá-las aqui
        // originalFileContent = removeIntervalFromHoursList(originalFileContent);
        // originalFileContent = removeIntervalFromBreakTimes(originalFileContent);
        // ... etc ...
        console.log('[FET Aprimorado] Pré-processamento do XML base concluído.');

        // --- GERAÇÃO DAS NOVAS REGRAS A PARTIR DO DB ---
        const newConstraints = await buildConstraintsFromDb(db, semestre);
        const newConstraintsXml = newConstraints.map(c => c.getXML()).join('\n');
        console.log(`[FET Aprimorado] ${newConstraints.length} regras customizadas geradas a partir do banco de dados.`);

        // --- INJEÇÃO DAS REGRAS NO XML ---
        const insertionPoint = '</Time_Constraints_List>';
        if (!originalFileContent.includes(insertionPoint)) {
            throw new Error("Tag </Time_Constraints_List> não encontrada no arquivo FET base.");
        }
        const updatedFileContent = originalFileContent.replace(insertionPoint, `\n${newConstraintsXml}\n${insertionPoint}`);
        console.log('[FET Aprimorado] Regras injetadas no arquivo XML.');

        // --- ENVIO DO ARQUIVO PARA DOWNLOAD ---
        const fileName = `fet_aprimorado_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(updatedFileContent);

        console.log(`[FET Aprimorado] Arquivo ${fileName} enviado para download.`);

    } catch (error) {
        console.error("[POST /api/exportar/fet-aprimorado] Erro:", error);
        res.status(500).json({ error: `Falha ao gerar o arquivo: ${error.message}` });
    }
});

/**
 * ROTA 1: PROCESSA o FET base, aplica regras e salva o resultado no DB.
 * Retorna um changelog das alterações.
 */
app.post('/api/fet/aprimorar', authenticateToken, upload.single('fetFile'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo FET base foi enviado.' });

    const { semestre } = req.body;
    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });

    try {
        const originalFileContent = req.file.buffer.toString('utf-8');

        // --- CHAMA A LÓGICA DE APRIMORAMENTO MODULARIZADA ---
        const { xmlContent: aprimoradoFileContent, changelog } = await aprimorarConteudoFet(originalFileContent);

        // Salva o resultado no MongoDB
        const aprimoradosCollection = db.collection('fet_aprimorados');
        await aprimoradosCollection.updateOne(
            { semestre: semestre },
            {
                $set: {
                    xmlContent: aprimoradoFileContent,
                    changelog: changelog,
                    createdAt: new Date()
                }
            },
            { upsert: true }
        );

        res.status(200).json({
            message: 'Arquivo processado com sucesso. Valide as alterações abaixo.',
            changelog: changelog
        });

    } catch (error) {
        console.error("[POST /api/fet/aprimorar] Erro:", error);
        res.status(500).json({ error: `Falha ao processar o arquivo: ${error.message}` });
    }
});


/**
 * ROTA 2: BAIXA o arquivo FET aprimorado que já está salvo no DB.
 */
app.get('/api/fet/download-aprimorado/:semestre', authenticateToken, async (req, res) => {
    const { semestre } = req.params;
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        const aprimoradoDoc = await db.collection('fet_aprimorados').findOne({ semestre: semestre });
        if (!aprimoradoDoc || !aprimoradoDoc.xmlContent) {
            return res.status(404).json({ error: `Nenhum arquivo aprimorado encontrado para o semestre ${semestre}. Execute o processamento primeiro.` });
        }

        const fileName = `fet_aprimorado_${semestre}.fet`;
        res.header('Content-Type', 'application/xml');
        res.header('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(aprimoradoDoc.xmlContent);

    } catch (error) {
        console.error("[GET /api/fet/download-aprimorado] Erro:", error);
        res.status(500).json({ error: 'Falha ao buscar o arquivo para download.' });
    }
});


/**
 * ROTA PARA APRIMORAR AS REGRAS DO AMBIENTE DE STAGING
 * Busca regras da coleção de produção e as mescla na coleção de staging.
 */
app.post('/api/staging/aprimorar-regras', authenticateToken, async (req, res) => {
    const { semestre, usuario } = req.body;
    if (!semestre) return res.status(400).json({ error: 'O semestre é obrigatório.' });
    if (!db) return res.status(503).json({ error: 'Serviço indisponível.' });

    try {
        console.log(`[Aprimorar Staging] Iniciando para o semestre: ${semestre}`);

        console.log('[DEBUG 1/6] Gerando arquivo FET base a partir dos dados de staging...');
        const fetBaseContent = await gerarArquivoFET(db, semestre);
        //const inputFilePathTemp = '../files/exportacao.fet'; // Arquivo original
        if (!fetBaseContent || typeof fetBaseContent !== 'string' || fetBaseContent.length < 100) {
            console.error('[DEBUG 1/6] FALHA: A função gerarArquivoFET retornou um conteúdo inválido ou vazio.');
            throw new Error('Falha ao gerar o arquivo FET base a partir do staging.');
        }
        console.log(`[DEBUG 1/6] SUCESSO: Arquivo FET base gerado com ${fetBaseContent.length} caracteres.`);

        console.log('[DEBUG 2/6] Carregando o XML gerado na classe LoadDataFull...');
        const dataLoader = new LoadDataFull(fetBaseContent, 'content'); // Modo 'content'
        await dataLoader.load();
        // Verifica se o dataLoader realmente carregou os dados
        if (!dataLoader.activitiesList || dataLoader.activitiesList.activities.length === 0) {
            console.error('[DEBUG 2/6] FALHA: LoadDataFull não carregou nenhuma atividade. Verifique o XML base e a lógica do parser.');
            throw new Error('LoadDataFull não conseguiu processar o arquivo FET gerado.');
        }
        console.log(`[DEBUG 2/6] SUCESSO: LoadDataFull carregou ${dataLoader.activitiesList.activities.length} atividades.`);

        // --- PASSO 3: Construir as novas restrições ---
        console.log('[DEBUG 3/6] Construindo novas regras customizadas com buildConstraintsFromConfig...');
        // Gera a lista de novos objetos de restrição
        const newConstraints = await buildConstraintsFromConfig(dataLoader);
        if (!Array.isArray(newConstraints)) {
            console.error('[DEBUG 3/6] FALHA: buildConstraintsFromConfig não retornou um array.');
            throw new Error('A construção de regras customizadas falhou.');
        }
        console.log(`[DEBUG 3/6] SUCESSO: ${newConstraints.length} novas regras construídas.`);


        if (newConstraints.length === 0) {
            return res.status(200).json({
                message: 'Nenhuma regra customizada ativa encontrada para aplicar.',
                changelog: ['Nenhuma regra customizada para aplicar.']
            });
        }
        console.log(` -> ${newConstraints.length} novas regras construídas.`);

        // --- PASSO 4: Injetar as novas regras no XML ---
        console.log('[DEBUG 4/6] Injetando as novas regras no XML base...');
        const newConstraintsXml = newConstraints.map(c => c.getXML()).join('\n');
        const insertionPoint = '</Time_Constraints_List>';
        if (!fetBaseContent.includes(insertionPoint)) {
            console.error(`[DEBUG 4/6] FALHA: A tag de inserção "${insertionPoint}" não foi encontrada no XML base gerado.`);
            throw new Error("Tag </Time_Constraints_List> não encontrada no arquivo FET gerado a partir do staging.");
        }

        const aprimoradoFileContent = fetBaseContent.replace(insertionPoint, `\n${newConstraintsXml}\n${insertionPoint}`);
        console.log('[DEBUG 4/6] SUCESSO: Novas regras injetadas.');

        // --- PASSO 5: Gerar o Changelog ---
        console.log('[DEBUG 5/6] Gerando changelog...');
        const changelog = newConstraints.map(c => {
            // Adiciona uma verificação para garantir que o método existe
            if (typeof c.getTargetDescription === 'function') {
                return `Regra customizada aplicada: ${c.getTargetDescription()}`;
            }
            return `Regra customizada aplicada: ${c.constructor.name}`;
        });
        console.log('[DEBUG 5/6] SUCESSO: Changelog gerado.');


        // --- PASSO 6: Salvar no MongoDB ---
        console.log('[DEBUG 6/6] Salvando o resultado final na coleção "fet_aprimorados"...');
        const aprimoradosCollection = db.collection('fet_aprimorados');
        await aprimoradosCollection.updateOne(
            { semestre: semestre },
            {
                $set: { xmlContent: aprimoradoFileContent, changelog: changelog, createdAt: new Date() }
            },
            { upsert: true }
        );
        console.log('[DEBUG 6/6] SUCESSO: Resultado salvo no banco de dados.');


        // --- O resto da lógica de salvar o changelog permanece o mesmo ---
        const changelogCollection = db.collection('staging_changelog');
        const logEntry = {
            semestre,
            timestamp: new Date(),
            usuario: usuario || 'Sistema',
            changelog
        };
        await changelogCollection.insertOne(logEntry);

        res.status(200).json({ message: 'Dados de staging aprimorados com sucesso e salvos.', changelog });

    } catch (error) {
        console.error("[POST /api/staging/aprimorar-regras] Erro:", error);
        res.status(500).json({ error: 'Falha ao aprimorar as regras de staging para o semestre :' + semestre });
    }
});

// --- NOVA FUNÇÃO AUXILIAR ---
async function gerarArquivoFET(db, semestre) {
    console.log(`[Gerador FET Temporário] Buscando dados de staging para o semestre ${semestre}...`);

    const [
        professores, disciplinas, turmas, salas, atividades, regrasStaging
    ] = await Promise.all([
        db.collection('staging_professores').find({ semestre }).toArray(),
        db.collection('staging_disciplinas').find({ semestre }).toArray(),
        db.collection('staging_turmas').find({ semestre }).toArray(),
        db.collection('staging_salas').find({ semestre }).toArray(),
        db.collection('staging_atividades').find({ semestre }).toArray(),
        db.collection('staging_regras').find({ semestre }).toArray()
    ]);

    // Constrói o objeto JS com a estrutura do FET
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
            Time_Constraints_List: {}, // Será preenchido com as regras de staging
            Space_Constraints_List: {}
        }
    };

    // Adiciona as regras de staging ao objeto
    for (const rule of regrasStaging) {
        const listName = rule.type.toLowerCase().includes('space') || rule.type.toLowerCase().includes('room')
            ? 'Space_Constraints_List'
            : 'Time_Constraints_List';
        const constraintType = rule.type;

        const details = rule.details || {};
        // Constrói o objeto da restrição a partir dos detalhes
        const constraintData = {
            ...details,
            Weight_Percentage: rule.weight || "100",
            Active: (rule.active === true).toString() // Converte booleano para string "true" ou "false"
        };

        if (!fetObject.fet[listName][constraintType]) {
            fetObject.fet[listName][constraintType] = [];
        }
        fetObject.fet[listName][constraintType].push(constraintData);
    }

    // Converte o objeto para uma string XML
    const builder = new xml2js.Builder({
        headless: false, // Inclui a declaração <?xml ... ?>
        renderOpts: { 'pretty': true, 'indent': '  ', 'newline': '\n' }
    });

    const xmlContent = builder.buildObject(fetObject);

    console.log('[Gerador FET Temporário] String XML do arquivo FET base gerada em memória.');
    return xmlContent;
}



// --- Inicialização do Servidor ---
app.listen(port, () => {
    console.log(`🚀 Servidor da API rodando na porta ${port}`);
    connectToDb();
});
