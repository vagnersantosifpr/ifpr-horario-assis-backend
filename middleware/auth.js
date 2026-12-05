const jwt = require('jsonwebtoken');

// Middleware para verificar se o usuário é admin
const isAdmin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Acesso negado. Nenhum token fornecido.' });
    }
    try {
        const jwtSecret = process.env.JWT_SECRET || 'ifpr-horarios-secret-key-Assis-2026';
        const decoded = jwt.verify(token, jwtSecret);
        
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Acesso proibido. Requer privilégios de administrador.' });
        }
        
        req.user = decoded; // Adiciona os dados do usuário à requisição
        next();
    } catch (error) {
        res.status(400).json({ error: 'Token inválido.' });
    }
};

module.exports = { isAdmin };