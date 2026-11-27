import { useContext, useEffect, useState } from 'react';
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
