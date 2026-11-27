import { useState, useContext } from 'react';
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
