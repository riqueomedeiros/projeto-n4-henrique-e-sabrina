const fs = require('fs');
const path = require('path');

const arquivos = {
  "web/.env.example": `VITE_API_URL=http://localhost:3000
`,

  "web/.gitignore": `node_modules/
dist/
.env
.env.local
`,

  "web/index.html": `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#252047" />
    <title>SoundRate — Diário musical</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,

  "web/package.json": `{
  "name": "soundrate-web",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "vite build",
    "preview": "vite preview --host 0.0.0.0"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "axios": "^1.7.9",
    "react-router-dom": "^6.28.1",
    "styled-components": "^6.1.13"
  },
  "devDependencies": {
    "vite": "^6.4.0",
    "@vitejs/plugin-react": "^4.7.0"
  }
}
`,

  "web/src/App.jsx": `import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Registrar from './pages/Registrar';
import Albuns from './pages/Albuns';
import Aprovacoes from './pages/Aprovacoes';

function PrivateRoute({ children, admin = false }) {
  const { token, usuario } = useContext(AuthContext);
  if (!token || !usuario) return <Navigate to="/login" replace />;
  if (admin && usuario.role !== 'admin') return <Navigate to="/albuns" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { token, usuario } = useContext(AuthContext);
  return token && usuario ? <Navigate to="/albuns" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/albuns" replace />} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/registrar" element={<PublicRoute><Registrar /></PublicRoute>} />
            <Route path="/albuns" element={<PrivateRoute><Albuns /></PrivateRoute>} />
            <Route path="/aprovacoes" element={<PrivateRoute admin><Aprovacoes /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
`,

  "web/src/api/api.js": `import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

export default api;
`,

  "web/src/components/Navbar.jsx": `import { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AuthContext } from '../context/AuthContext';

const Barra = styled.nav\`
  background: #252047;
  color: white;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  padding: 16px max(20px, calc((100% - 1060px) / 2));
  a { color: white; text-decoration: none; }
  a.active { border-bottom: 2px solid #c3a6ff; }
\`;

const Marca = styled(Link)\`
  font-size: 23px;
  font-weight: bold;
  margin-right: auto;
\`;

const Nome = styled.span\`
  color: #ddd4f0;
  overflow-wrap: anywhere;
\`;

export default function Navbar() {
  const { token, usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  function sair() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <Barra aria-label="Navegação principal">
      <Marca to="/">♫ SoundRate</Marca>
      {token && usuario ? (
        <>
          <NavLink to="/albuns">Álbuns</NavLink>
          {usuario.role === 'admin' && <NavLink to="/aprovacoes">Aprovações</NavLink>}
          <Nome>{usuario.nome}</Nome>
          <button onClick={sair}>Sair</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/registrar">Registrar</NavLink>
        </>
      )}
    </Barra>
  );
}
`,

  "web/src/context/AuthContext.jsx": `import { createContext, useState } from 'react';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario'));
    } catch {
      return null;
    }
  });

  function login(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    setToken(token);
    setUsuario(usuario);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ token, usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
`,

  "web/src/main.jsx": `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import GlobalStyle from './styles/GlobalStyle';

createRoot(document.getElementById('root')).render(
  <>
    <GlobalStyle />
    <App />
    <footer>SoundRate · Henrique de Oliveira Medeiros e Sabrina Franca Costa</footer>
  </>
);
`,

  "web/src/pages/Albuns.jsx": `import { useEffect, useState } from 'react';
import api from '../api/api';

const albumVazio = {
  titulo: '', artista: '', genero: '', anoLancamento: '', nota: '5', resenha: ''
};

export default function Albuns() {
  const [albuns, setAlbuns] = useState([]);
  const [form, setForm] = useState(albumVazio);
  const [editando, setEditando] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtroNota, setFiltroNota] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function carregarAlbuns() {
    setCarregando(true);
    try {
      const { data } = await api.get('/albuns');
      setAlbuns(data);
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Erro ao carregar os álbuns.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarAlbuns();
  }, []);

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function limparFormulario() {
    setForm(albumVazio);
    setEditando(null);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    const dados = {
      ...form,
      anoLancamento: Number(form.anoLancamento),
      nota: Number(form.nota)
    };
    try {
      if (editando) {
        await api.put('/albuns/' + editando, dados);
      } else {
        await api.post('/albuns', dados);
      }
      limparFormulario();
      await carregarAlbuns();
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Erro ao salvar álbum.');
    } finally {
      setSalvando(false);
    }
  }

  function editar(album) {
    setEditando(album._id);
    setForm({
      titulo: album.titulo,
      artista: album.artista,
      genero: album.genero,
      anoLancamento: String(album.anoLancamento),
      nota: String(album.nota),
      resenha: album.resenha || ''
    });
    setErro('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(album) {
    if (!window.confirm('Excluir o álbum "' + album.titulo + '"?')) return;
    setErro('');
    try {
      await api.delete('/albuns/' + album._id);
      if (editando === album._id) limparFormulario();
      await carregarAlbuns();
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Erro ao excluir álbum.');
    }
  }

  const termo = busca.trim().toLowerCase();
  const albunsFiltrados = albuns.filter((album) => {
    const corresponde = album.titulo.toLowerCase().includes(termo) ||
      album.artista.toLowerCase().includes(termo);
    return corresponde && (!filtroNota || album.nota === Number(filtroNota));
  });

  return (
    <>
      <header className="cabecalho">
        <h1>Meus álbuns</h1>
        <p className="descricao">Seu diário de músicas, avaliações e descobertas.</p>
      </header>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <section className="painel">
        <h2>{editando ? 'Editar álbum' : 'Novo álbum'}</h2>
        <form onSubmit={salvar}>
          <div className="grade">
            <label>Título <input name="titulo" value={form.titulo} onChange={alterarCampo} required /></label>
            <label>Artista <input name="artista" value={form.artista} onChange={alterarCampo} required /></label>
            <label>Gênero <input name="genero" value={form.genero} onChange={alterarCampo} required /></label>
            <label>Ano de lançamento
              <input type="number" name="anoLancamento" min="1" max={new Date().getFullYear() + 1} step="1" value={form.anoLancamento} onChange={alterarCampo} required />
            </label>
            <label>Nota
              <select name="nota" value={form.nota} onChange={alterarCampo} required>
                {[1, 2, 3, 4, 5].map((nota) => <option key={nota} value={nota}>{nota} de 5</option>)}
              </select>
            </label>
          </div>
          <label>Resenha
            <textarea name="resenha" value={form.resenha} onChange={alterarCampo} placeholder="O que achou do álbum?" />
          </label>
          <div className="acoes">
            <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Adicionar álbum'}</button>
            {editando && <button type="button" className="secundario" onClick={limparFormulario}>Cancelar</button>}
          </div>
        </form>
      </section>
      <section className="painel">
        <h2>Minha coleção</h2>
        <div className="grade">
          <label>Buscar por título ou artista
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar álbum..." />
          </label>
          <label>Filtrar por nota
            <select value={filtroNota} onChange={(e) => setFiltroNota(e.target.value)}>
              <option value="">Todas as notas</option>
              {[1, 2, 3, 4, 5].map((nota) => <option key={nota} value={nota}>{nota} de 5</option>)}
            </select>
          </label>
        </div>
      </section>
      {carregando ? <p>Carregando álbuns...</p> : (
        <>
          <p className="descricao">{albunsFiltrados.length} álbum(ns) encontrado(s)</p>
          {albunsFiltrados.length === 0 && <p>Nenhum álbum encontrado.</p>}
          <div className="lista">
            {albunsFiltrados.map((album) => (
              <article className="painel" key={album._id}>
                <h3>{album.titulo}</h3>
                <p>{album.artista}</p>
                <p className="descricao">{album.genero} · {album.anoLancamento}</p>
                <p className="nota" aria-label={'Nota ' + album.nota + ' de 5'}>{'★'.repeat(Math.max(0, Math.min(5, Math.floor(album.nota))))} {album.nota}/5</p>
                <p className="resenha">{album.resenha || 'Sem resenha.'}</p>
                <div className="acoes">
                  <button className="secundario" onClick={() => editar(album)}>Editar</button>
                  <button className="perigo" onClick={() => excluir(album)}>Excluir</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
`,

  "web/src/pages/Aprovacoes.jsx": `import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';

export default function Aprovacoes() {
  const { usuario } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [alterando, setAlterando] = useState(null);

  async function carregarUsuarios() {
    setCarregando(true);
    try {
      const { data } = await api.get('/usuarios');
      setUsuarios(data);
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Erro ao carregar usuários.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarUsuarios();
  }, []);

  async function alterarAprovacao(conta) {
    setErro('');
    setAlterando(conta._id);
    try {
      await api.patch('/usuarios/' + conta._id + '/aprovar', { aprovado: !conta.aprovado });
      await carregarUsuarios();
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Erro ao alterar aprovação.');
    } finally {
      setAlterando(null);
    }
  }

  return (
    <>
      <header className="cabecalho">
        <h1>Aprovações</h1>
        <p className="descricao">Gerencie quem pode acessar o SoundRate.</p>
      </header>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <section className="painel">
        <h2>Usuários cadastrados</h2>
        {carregando ? <p>Carregando usuários...</p> : usuarios.length === 0 ? <p>Nenhum usuário encontrado.</p> : (
          <div className="tabela">
            <table>
              <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th>Ação</th></tr></thead>
              <tbody>
                {usuarios.map((conta) => (
                  <tr key={conta._id}>
                    <td>{conta.nome}</td>
                    <td>{conta.email}</td>
                    <td>{conta.role === 'admin' ? 'Administrador' : 'Usuário'}</td>
                    <td>{conta.aprovado ? 'Aprovado' : 'Pendente / bloqueado'}</td>
                    <td>
                      {conta._id === usuario.id ? (
                        <span className="descricao">Sua conta</span>
                      ) : (
                        <button className={conta.aprovado ? 'perigo' : ''} disabled={alterando !== null} onClick={() => alterarAprovacao(conta)}>
                          {alterando === conta._id ? 'Atualizando...' : conta.aprovado ? 'Bloquear' : 'Aprovar'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
`,

  "web/src/pages/Login.jsx": `import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  function preencher(emailTeste) {
    setEmail(emailTeste);
    setSenha('123456');
    setErro('');
  }

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      const { data } = await api.post('/usuarios/login', { email, senha });
      login(data.token, data.usuario);
      navigate('/albuns', { replace: true });
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Não foi possível entrar. Verifique a conexão com a API.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="painel autenticacao">
      <p className="descricao">Seu diário musical</p>
      <h1>Entrar no SoundRate</h1>
      <p>Registre os álbuns que você ouviu e compartilhe suas impressões com seu próprio diário.</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <form onSubmit={entrar}>
        <label>E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password" />
        </label>
        <button type="submit" disabled={carregando}>{carregando ? 'Entrando...' : 'Entrar'}</button>
      </form>
      <hr />
      <p className="descricao">Contas de teste</p>
      <div className="acoes">
        <button type="button" className="secundario" onClick={() => preencher('admin@teste.com')}>Administrador</button>
        <button type="button" className="secundario" onClick={() => preencher('usuario@teste.com')}>Usuário</button>
      </div>
      <p style={{ marginTop: 18 }}>Não tem conta? <Link to="/registrar">Cadastre-se</Link></p>
    </section>
  );
}
`,

  "web/src/pages/Registrar.jsx": `import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function Registrar() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  async function registrar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await api.post('/usuarios/registrar', { nome, email, senha });
      setSucesso(true);
    } catch (err) {
      setErro(err.response?.data?.mensagem || 'Não foi possível cadastrar. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="painel autenticacao">
      <h1>Criar conta</h1>
      <p className="descricao">O acesso será liberado após a aprovação do administrador.</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {sucesso ? (
        <>
          <p className="sucesso" role="status">Cadastro realizado! Aguarde a aprovação do administrador antes de entrar.</p>
          <button onClick={() => navigate('/login')}>Voltar ao login</button>
        </>
      ) : (
        <form onSubmit={registrar}>
          <label>Nome
            <input value={nome} onChange={(e) => setNome(e.target.value)} required autoComplete="name" />
          </label>
          <label>E-mail
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} autoComplete="new-password" />
          </label>
          <button disabled={carregando}>{carregando ? 'Cadastrando...' : 'Registrar'}</button>
          <Link to="/login">Já tenho conta</Link>
        </form>
      )}
    </section>
  );
}
`,

  "web/src/styles/GlobalStyle.js": `import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle\`
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    color: #29263b;
    background: #f4f3f8;
    line-height: 1.5;
  }
  #root { min-height: 100vh; display: flex; flex-direction: column; }
  main { flex: 1; width: min(1100px, 100%); margin: 0 auto; padding: 28px 20px; }
  h1, h2, h3, p { margin: 0 0 12px; }
  h1 { font-size: 28px; }
  a { color: #6545bb; }
  button, input, select, textarea { font: inherit; }
  button {
    background: #6545bb;
    color: white;
    border: 1px solid transparent;
    border-radius: 8px;
    padding: 10px 16px;
    font-weight: bold;
    cursor: pointer;
  }
  button:hover { filter: brightness(0.93); }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
  button.secundario { background: #ede9f6; color: #4f3987; }
  button.perigo { background: #a92e48; }
  input, select, textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d4d0e0;
    border-radius: 8px;
    background: #fff;
    color: #29263b;
  }
  input:focus, select:focus, textarea:focus, button:focus-visible, a:focus-visible {
    outline: 2px solid #916bdb;
    outline-offset: 2px;
  }
  label { display: flex; flex-direction: column; gap: 6px; font-weight: bold; }
  form { display: grid; gap: 14px; }
  textarea { resize: vertical; min-height: 90px; }
  .painel {
    background: #fff;
    border: 1px solid #e3e0ed;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
  }
  .autenticacao { max-width: 460px; margin: 30px auto; }
  .acoes { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
  .erro { background: #fff0f2; color: #9a2040; padding: 12px; border-radius: 8px; }
  .sucesso { background: #e8f7ed; color: #24593b; padding: 12px; border-radius: 8px; }
  .descricao { color: #656176; }
  .resenha { white-space: pre-wrap; overflow-wrap: anywhere; }
  .nota { font-weight: bold; color: #795516; }
  .lista { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
  .lista .painel { margin-bottom: 0; overflow-wrap: anywhere; }
  .cabecalho { margin-bottom: 20px; }
  .tabela { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th, td { padding: 12px 10px; border-bottom: 1px solid #eeeaf5; }
  th { background: #f5f2fa; }
  footer { text-align: center; padding: 20px; border-top: 1px solid #e3e0ed; color: #656176; font-size: 14px; }
  @media (max-width: 600px) {
    main { padding: 20px 14px; }
    .painel { padding: 18px; }
  }
\`;

export default GlobalStyle;
`,

  "web/vite.config.js": `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\\/api/, '')
      }
    }
  }
});
`,

};

for (const [nome, conteudo] of Object.entries(arquivos)) {
  const destino = path.join(__dirname, nome);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo, 'utf8');
  console.log('Criado: ' + nome);
}
