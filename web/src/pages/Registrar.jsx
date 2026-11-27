import { useState } from 'react';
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
