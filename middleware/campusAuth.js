const admin = require('firebase-admin');

const ASSIS_CAMPUS_ID = 'assis-chateaubriand';
const ASSIS_EXCLUSIVE_EMAIL = 'vagner.simoes@ifpr.edu.br';

if (!admin.apps.length) {
    admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0516085225',
    });
}

async function verifyTokenPayload(token) {
    if (!token || typeof token !== 'string') {
        throw new Error('Token ausente ou inválido.');
    }
    try {
        return await admin.auth().verifyIdToken(token);
    } catch (firebaseErr) {
        const allowDevFallback =
            process.env.NODE_ENV === 'development' &&
            process.env.ALLOW_UNVERIFIED_DEV_TOKENS === 'true';

        if (!allowDevFallback) {
            throw firebaseErr;
        }

        const jwt = require('jsonwebtoken');
        const localDecoded = jwt.decode(token);
        if (localDecoded && typeof localDecoded === 'object' && localDecoded.email) {
            return {
                uid: localDecoded.uid || localDecoded.sub || 'dev-user-ifpr',
                email: String(localDecoded.email).trim().toLowerCase(),
                name: localDecoded.name || 'Docente IFPR',
                picture: localDecoded.picture || null,
                email_verified: localDecoded.email_verified === true,
            };
        }
        throw firebaseErr;
    }
}

async function requireIfprAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (!token) {
            return res.status(401).json({ error: 'Token de autenticação ausente.' });
        }

        const decoded = await verifyTokenPayload(token);
        const email = (decoded.email || '').trim().toLowerCase();

        // Permite qualquer e-mail @ifpr.edu.br verificado (conforme regra da seção 1)
        if (decoded.email_verified === false || !email.endsWith('@ifpr.edu.br')) {
            return res.status(403).json({ error: 'Acesso restrito a usuários @ifpr.edu.br verificados.' });
        }

        req.authUser = {
            uid: decoded.uid,
            email,
            name: decoded.name || email,
            picture: decoded.picture || null
        };
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
}

async function requireCampusAccess(req, res, next) {
    try {
        const db = req.app.locals.db;
        if (!db) {
            return res.status(503).json({ error: 'Banco de dados ainda não conectado.' });
        }

        const email = req.authUser.email;
        const requestedCampus =
            (req.headers['x-campus-id'] || req.query.campusId || '').toString().trim().toLowerCase();

        // Regra exclusiva de Assis Chateaubriand (ativa apenas se LOCK_ASSIS for explicitamente 'true')
        if (requestedCampus === ASSIS_CAMPUS_ID && process.env.LOCK_ASSIS === 'true' && email !== ASSIS_EXCLUSIVE_EMAIL) {
            return res.status(403).json({
                error: 'Acesso temporariamente exclusivo ao Prof. Vagner para o Campus Assis Chateaubriand.',
            });
        }

        let campus = null;
        if (email === ASSIS_EXCLUSIVE_EMAIL && (!requestedCampus || requestedCampus === ASSIS_CAMPUS_ID)) {
            campus = await db.collection('campi').findOne({ slug: ASSIS_CAMPUS_ID });
        } else if (requestedCampus) {
            campus = await db.collection('campi').findOne({
                slug: requestedCampus,
                $or: [{ criadoPorEmail: email }, { 'membros.email': email }],
            });
        } else {
            campus = await db.collection('campi').findOne({
                $or: [{ criadoPorEmail: email }, { 'membros.email': email }],
            });
        }

        if (!campus) {
            return res.status(404).json({
                error: 'Nenhum campus vinculado a este usuário.',
                code: 'CAMPUS_NOT_REGISTERED',
            });
        }

        if (campus.acessoExclusivoEmail && campus.acessoExclusivoEmail !== email) {
            return res.status(403).json({ error: 'Acesso exclusivo não autorizado para este e-mail.' });
        }

        req.campus = campus;
        req.campusId = campus.slug;
        next();
    } catch (err) {
        console.error('[requireCampusAccess] Erro:', err);
        return res.status(500).json({ error: 'Erro ao validar acesso ao campus.' });
    }
}

module.exports = {
    requireIfprAuth,
    requireCampusAccess,
    verifyTokenPayload,
    ASSIS_CAMPUS_ID,
    ASSIS_EXCLUSIVE_EMAIL
};