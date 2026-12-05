const jwt = require('jsonwebtoken');

// Middleware geral para verificar token e adicionar dados do usuário à requisição
const authenticateToken = (req, res, next) => {
    console.log(`\n--- [Auth Middleware] Iniciando verificação para a rota: ${req.method} ${req.originalUrl} ---`);

    // 1. Verifica se o cabeçalho 'authorization' existe
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        console.error('[AUTH DEBUG] FALHA: Cabeçalho de autorização ausente.');
        return res.status(401).json({ error: 'Acesso negado. Cabeçalho de autorização ausente.' });
    }
    console.log(`[AUTH DEBUG] Cabeçalho de autorização encontrado: "${authHeader}"`);

    // 2. Extrai o token do cabeçalho (formato "Bearer TOKEN")
    const token = authHeader.split(' ')[1];
    if (!token) {
        console.error('[AUTH DEBUG] FALHA: Token não encontrado no cabeçalho. O formato deve ser "Bearer [token]".');
        return res.status(401).json({ error: 'Acesso negado. Token malformado.' });
    }
    console.log(`[AUTH DEBUG] Token extraído: "${token.substring(0, 15)}..."`); // Mostra apenas o início do token por segurança

    const jwtSecret = process.env.JWT_SECRET || 'ifpr-horarios-secret-key-Assis-2026';
    jwt.verify(token, jwtSecret, (err, user) => {
        if (err) {
            console.error('[AUTH DEBUG] FALHA: Erro na verificação do token JWT.', err.message);
            // Retorna um erro específico dependendo do tipo de falha
            if (err.name === 'TokenExpiredError') {
                return res.status(403).json({ error: 'Token expirado. Por favor, faça login novamente.' });
            }
            return res.status(403).json({ error: 'Token inválido.' });
        }
        
        // 4. Se o token for válido, anexa os dados do usuário à requisição
        console.log('[AUTH DEBUG] SUCESSO: Token verificado com sucesso.');
        console.log('[AUTH DEBUG] Dados do usuário decodificados:', user);
        
        req.user = user; // Anexa o payload decodificado (ex: { userId, username, role, cursosGerenciados })
        
        console.log('--- [Auth Middleware] Verificação concluída. Prosseguindo para a próxima etapa (controller). ---\n');
        next(); // Passa para a próxima função (a lógica da sua rota)
    });
};

module.exports = { authenticateToken };