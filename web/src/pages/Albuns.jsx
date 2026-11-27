import { useEffect, useState } from 'react';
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
