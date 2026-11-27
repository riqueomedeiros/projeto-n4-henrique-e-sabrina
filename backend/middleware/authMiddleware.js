const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

module.exports = async (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensagem: 'Token ausente' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return res.status(401).json({ mensagem: 'Token inválido ou expirado' });
  }

  try {
    const usuario = await Usuario.findById(decoded.id);
    if (!usuario || !usuario.aprovado) {
      return res.status(403).json({ mensagem: 'Acesso não aprovado pelo administrador' });
    }
    req.usuarioId = usuario._id;
    req.usuarioRole = usuario.role;
    next();
  } catch (err) {
    res.status(500).json({ mensagem: 'Erro ao verificar usuário' });
  }
};
