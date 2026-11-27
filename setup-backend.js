const fs = require('fs');
const path = require('path');

const arquivos = {
  "backend/.env.example": `MONGO_URI=mongodb://127.0.0.1:27017/soundrate
JWT_SECRET=
PORT=3000
`,

  "backend/.gitignore": `node_modules/
.env
`,

  "backend/app.js": `const express = require('express');
const cors = require('cors');
const usuarioRoutes = require('./routes/usuarioRoutes');
const albumRoutes = require('./routes/albumRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ mensagem: 'API SoundRate funcionando' }));
app.use('/usuarios', usuarioRoutes);
app.use('/albuns', albumRoutes);

module.exports = app;
`,

  "backend/controllers/albumController.js": `const Album = require('../models/Album');

exports.criar = async (req, res) => {
  const { titulo, artista, genero, anoLancamento, nota, resenha } = req.body;
  try {
    const album = await Album.create({
      titulo, artista, genero, anoLancamento, nota, resenha, usuarioId: req.usuarioId
    });
    res.status(201).json({ mensagem: 'Álbum criado', album });
  } catch (err) {
    res.status(err.name === 'ValidationError' ? 400 : 500).json({ mensagem: 'Erro ao criar álbum' });
  }
};

exports.listar = async (req, res) => {
  try {
    const albuns = await Album.find({ usuarioId: req.usuarioId }).lean();
    res.json(albuns);
  } catch (err) {
    res.status(500).json({ mensagem: 'Erro ao listar álbuns' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const album = await Album.findOne({ _id: req.params.id, usuarioId: req.usuarioId });
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json(album);
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ mensagem: 'Erro ao buscar álbum' });
  }
};

exports.atualizar = async (req, res) => {
  const { titulo, artista, genero, anoLancamento, nota, resenha } = req.body;
  try {
    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, usuarioId: req.usuarioId },
      { titulo, artista, genero, anoLancamento, nota, resenha },
      { new: true, runValidators: true }
    );
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json({ mensagem: 'Álbum atualizado', album });
  } catch (err) {
    const status = ['CastError', 'ValidationError'].includes(err.name) ? 400 : 500;
    res.status(status).json({ mensagem: 'Erro ao atualizar álbum' });
  }
};

exports.excluir = async (req, res) => {
  try {
    const album = await Album.findOneAndDelete({ _id: req.params.id, usuarioId: req.usuarioId });
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json({ mensagem: 'Álbum excluído' });
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ mensagem: 'Erro ao excluir álbum' });
  }
};
`,

  "backend/controllers/usuarioController.js": `const Usuario = require('../models/Usuario');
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
`,

  "backend/middleware/authMiddleware.js": `const jwt = require('jsonwebtoken');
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
`,

  "backend/models/Album.js": `const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true },
  artista: { type: String, required: true, trim: true },
  genero: { type: String, required: true, trim: true },
  anoLancamento: { type: Number, required: true },
  nota: { type: Number, required: true, min: 1, max: 5 },
  resenha: { type: String, default: '' },
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true }
});

module.exports = mongoose.model('Album', albumSchema);
`,

  "backend/models/Usuario.js": `const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  senhaHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'usuario'], default: 'usuario' },
  aprovado: { type: Boolean, default: false }
});

module.exports = mongoose.model('Usuario', usuarioSchema);
`,

  "backend/package.json": `{
  "name": "soundrate-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": { "start": "node server.js", "dev": "node --watch server.js" },
  "dependencies": {
    "express": "^4.21.2",
    "mongoose": "^8.9.5",
    "dotenv": "^16.4.7",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^3.0.2",
    "cors": "^2.8.5"
  }
}
`,

  "backend/routes/albumRoutes.js": `const express = require('express');
const router = express.Router();
const controller = require('../controllers/albumController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.post('/', controller.criar);
router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
`,

  "backend/routes/usuarioRoutes.js": `const express = require('express');
const router = express.Router();
const controller = require('../controllers/usuarioController');
const auth = require('../middleware/authMiddleware');

router.post('/registrar', controller.registrar);
router.post('/login', controller.login);
router.get('/', auth, controller.listar);
router.patch('/:id/aprovar', auth, controller.aprovar);

module.exports = router;
`,

  "backend/seed.js": `const Usuario = require('./models/Usuario');
const Album = require('./models/Album');
const bcrypt = require('bcryptjs');

module.exports = async () => {
  if (await Usuario.countDocuments() > 0) return;

  const senhaHash = await bcrypt.hash('123456', 10);
  const usuarios = await Usuario.create([
    { nome: 'Administrador', email: 'admin@teste.com', senhaHash, role: 'admin', aprovado: true },
    { nome: 'Usuário Teste', email: 'usuario@teste.com', senhaHash, role: 'usuario', aprovado: true },
    { nome: 'Usuário Pendente', email: 'pendente@teste.com', senhaHash, role: 'usuario', aprovado: false }
  ]);

  await Album.create([
    { titulo: 'Thriller', artista: 'Michael Jackson', genero: 'Pop', anoLancamento: 1982, nota: 5, resenha: 'Um clássico do pop.', usuarioId: usuarios[1]._id },
    { titulo: 'Discovery', artista: 'Daft Punk', genero: 'Eletrônica', anoLancamento: 2001, nota: 5, resenha: 'Ótima produção musical.', usuarioId: usuarios[1]._id },
    { titulo: 'Rumours', artista: 'Fleetwood Mac', genero: 'Rock', anoLancamento: 1977, nota: 4, resenha: 'Melodias marcantes.', usuarioId: usuarios[1]._id }
  ]);
  console.log('Dados de teste criados.');
};
`,

  "backend/server.js": `require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const mongoose = require('mongoose');
const app = require('./app');
const seed = require('./seed');

async function iniciar() {
  try {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
      throw new Error('Configure MONGO_URI e JWT_SECRET no arquivo .env');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB conectado');
    await seed();
    const port = process.env.PORT || 3000;
    app.listen(port, '0.0.0.0', () => console.log('Servidor na porta ' + port));
  } catch (err) {
    console.error('Erro ao iniciar:', err.message);
    process.exit(1);
  }
}

iniciar();
`,

  "README.md": `# SoundRate — Diário e Avaliação de Álbuns Musicais

Projeto acadêmico full-stack para registrar álbuns ouvidos, atribuir notas de 1 a 5 e escrever resenhas pessoais.

## Integrantes

- Henrique de Oliveira Medeiros
- Sabrina Franca Costa

## Etapa 1 — Backend

API REST em JavaScript, Node.js, Express, MongoDB e Mongoose. Autenticação com JWT e senhas protegidas com bcryptjs. Não há upload de imagens.

## Como executar

1. Instale o Node.js LTS e configure um MongoDB local ou Atlas.
2. Na raiz do repositório, execute:

\`\`\`bash
node setup-backend.js
cd backend
npm install
\`\`\`

3. Copie o arquivo \`.env.example\` para \`.env\`. No Windows (PowerShell), use \`Copy-Item .env.example .env\`; no Linux/macOS, use \`cp .env.example .env\`.
4. Configure MONGO_URI com a conexão do seu banco e JWT_SECRET com uma chave longa e aleatória (por exemplo, gere com \`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"\`). Não publique o arquivo .env.
5. Execute \`npm start\`. A API estará em http://localhost:3000.

Ao conectar a um banco sem usuários, o seed cria três contas e três álbuns de exemplo pertencentes ao usuário aprovado. Utilize um banco exclusivo para testes: as contas abaixo têm senhas públicas e não devem ser utilizadas em produção.

## Logins de teste

| Email | Senha | Perfil | Aprovado |
|---|---|---|---|
| admin@teste.com | 123456 | Admin | Sim |
| usuario@teste.com | 123456 | Usuário | Sim |
| pendente@teste.com | 123456 | Usuário | Não |

## Aprovação de login

Todo cadastro novo fica pendente. O login com credenciais corretas de uma conta não aprovada retorna HTTP 403. O administrador entra em sua conta, lista os usuários e envia PATCH /usuarios/:id/aprovar com o JSON \`{"aprovado": true}\` para liberar ou \`{"aprovado": false}\` para bloquear. O bloqueio também impede o uso de tokens já emitidos. Somente o administrador pode fazer essas operações.

Nas rotas protegidas, envie o header Authorization: Bearer seguido do token recebido no login. Cada usuário gerencia apenas seus próprios álbuns.

## Rotas da API

| Método | Rota | Acesso |
|---|---|---|
| POST | /usuarios/registrar | Público |
| POST | /usuarios/login | Público |
| GET | /usuarios | Admin |
| PATCH | /usuarios/:id/aprovar | Admin |
| GET | /albuns | Autenticado |
| GET | /albuns/:id | Autenticado |
| POST | /albuns | Autenticado |
| PUT | /albuns/:id | Autenticado |
| DELETE | /albuns/:id | Autenticado |

Cadastro: nome, email, senha. Login: email, senha. Álbum: titulo, artista, genero, anoLancamento, nota e resenha.

## Web — etapa futura

O frontend Web será criado com React, Vite, Axios, React Router DOM e Styled Components. Terá login, cadastro, logout, rotas privadas, listagem de álbuns, criação, edição, exclusão, avaliações e painel de aprovação de usuários para o admin.

Após a criação da pasta frontend-web, executar:

\`\`\`bash
cd frontend-web
npm install
npm run dev
\`\`\`

Para gerar o build Web, utilizar \`npm run build\`.

## Mobile — etapa futura

O aplicativo será desenvolvido com React Native, Expo, Expo Router e Axios, em JavaScript. Terá cadastro, login, logout, gerenciamento dos álbuns e painel administrativo de aprovação.

Após a criação da pasta mobile, executar:

\`\`\`bash
cd mobile
npm install
npx expo start
\`\`\`

No emulador Android, utilizar http://10.0.2.2:3000 como URL da API. No celular físico, utilizar o IP local do computador com a porta 3000, na mesma rede.

### Build do APK (quando o aplicativo estiver implementado)

1. Configure a URL da API para um servidor acessível pelo dispositivo.
2. No diretório mobile, entre em uma conta Expo com \`npx eas-cli login\`.
3. Execute \`npx eas-cli build:configure\`.
4. No eas.json, configure o perfil de build preview para APK:

\`\`\`json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" }
    }
  }
}
\`\`\`

5. Execute \`npx eas-cli build --platform android --profile preview\`.
6. Baixe o APK pelo link fornecido após a conclusão do build.

Nesta etapa apenas o backend está implementado. Os comandos Web e Mobile são orientações para as próximas etapas.
`,

};

for (const [nome, conteudo] of Object.entries(arquivos)) {
  const destino = path.join(__dirname, nome);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo, 'utf8');
  console.log('Criado: ' + nome);
}
