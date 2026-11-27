import { StyleSheet } from 'react-native';

export const cores = {
  fundo: '#f4f3f8',
  texto: '#29263b',
  roxo: '#6545bb',
  escuro: '#252047',
  cinza: '#656176',
  branco: '#ffffff',
  perigo: '#a92e48'
};

export const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: cores.fundo },
  conteudo: { paddingBottom: 24 },
  titulo: { fontSize: 27, fontWeight: 'bold', color: cores.escuro, marginBottom: 8 },
  subtitulo: { fontSize: 16, color: cores.cinza, marginBottom: 18 },
  texto: { fontSize: 15, color: cores.texto, marginBottom: 6 },
  label: { fontSize: 14, fontWeight: 'bold', color: cores.texto, marginBottom: 6 },
  input: {
    backgroundColor: cores.branco, borderWidth: 1, borderColor: '#d4d0e0',
    borderRadius: 8, padding: 12, color: cores.texto, marginBottom: 14
  },
  resenha: { minHeight: 100, textAlignVertical: 'top' },
  painel: {
    padding: 16, backgroundColor: cores.branco, borderRadius: 12,
    borderWidth: 1, borderColor: '#e3e0ed', marginBottom: 12
  },
  nomeAlbum: { fontSize: 19, fontWeight: 'bold', color: cores.escuro, marginBottom: 4 },
  nota: { color: '#795516', fontWeight: 'bold', marginVertical: 6 },
  botao: { backgroundColor: cores.roxo, padding: 13, borderRadius: 8, alignItems: 'center', marginVertical: 5 },
  botaoTexto: { color: cores.branco, fontWeight: 'bold', fontSize: 15 },
  botaoSecundario: { backgroundColor: '#ede9f6' },
  textoSecundario: { color: '#4f3987' },
  botaoPerigo: { backgroundColor: cores.perigo },
  botaoDesativado: { opacity: 0.6 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  botaoNota: {
    minWidth: 42, padding: 12, borderRadius: 8, backgroundColor: '#ede9f6',
    alignItems: 'center', marginBottom: 14
  },
  notaSelecionada: { backgroundColor: cores.roxo },
  centralizado: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo },
  vazio: { color: cores.cinza, textAlign: 'center', marginTop: 24 },
  rodape: { color: cores.cinza, textAlign: 'center', fontSize: 12, marginTop: 24 },
  aprovado: { color: '#24593b', fontWeight: 'bold', marginVertical: 8 },
  pendente: { color: cores.perigo, fontWeight: 'bold', marginVertical: 8 }
});
