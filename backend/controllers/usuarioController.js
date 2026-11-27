const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registrar = async (req, res) => {
  const { nome, email, senha } = req.body;
  if (typeof nome !== 'string' || !nome.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof senha !== 'string' || senha.length < 6) {
    return res.status(400).json({ mensagem: 'Informe nome, email e senha com pelo menos 6 caracteres' });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    await Usuario.create({ nome, email, senhaHash, role: 'usuario', aprovado: false });
    res.status(201).json({ mensagem: 'Usuário criado. Aguarde a aprovação do administrador.' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ mensagem: 'Email já cadastrado' });
    }
    res.status(500).json({ mensagem: 'Erro ao registrar' });
  }
};

exports.login = async (req, res) => {
  const { email, senha } = req.body;
  if (typeof email !== 'string' || typeof senha !== 'string') {
    return res.status(400).json({ mensagem: 'Informe email e senha' });
  }

  try {
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() });
    if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
      return res.status(401).json({ mensagem: 'Email ou senha incorretos' });
    }
    if (!usuario.aprovado) {
      return res.status(403).json({ mensagem: 'Aguarde a aprovação do administrador.' });
    }

    const token = jwt.sign(
      { id: usuario._id, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({
      token,
      usuario: {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role
      }
    });
  } catch (err) {
    res.status(500).json({ mensagem: 'Erro ao autenticar' });
  }
};

exports.listar = async (req, res) => {
  if (req.usuarioRole !== 'admin') {
    return res.status(403).json({ mensagem: 'Acesso exclusivo do administrador' });
  }

  try {
    const usuarios = await Usuario.find().select('-senhaHash').lean();
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ mensagem: 'Erro ao listar usuários' });
  }
};

exports.aprovar = async (req, res) => {
  if (req.usuarioRole !== 'admin') {
    return res.status(403).json({ mensagem: 'Acesso exclusivo do administrador' });
  }

  const { aprovado } = req.body;
  if (typeof aprovado !== 'boolean') {
    return res.status(400).json({ mensagem: 'Informe aprovado como true ou false' });
  }

  if (req.params.id === String(req.usuarioId) && !aprovado) {
    return res.status(400).json({ mensagem: 'Você não pode bloquear sua própria conta' });
  }

  try {
    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id, { aprovado }, { new: true, runValidators: true }
    ).select('-senhaHash');
    if (!usuario) return res.status(404).json({ mensagem: 'Usuário não encontrado' });
    res.json({ mensagem: aprovado ? 'Usuário aprovado' : 'Usuário bloqueado', usuario });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ mensagem: 'ID inválido' });
    res.status(500).json({ mensagem: 'Erro ao atualizar usuário' });
  }
};
