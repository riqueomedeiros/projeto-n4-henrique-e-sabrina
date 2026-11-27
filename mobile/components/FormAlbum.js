import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { estilos } from '../styles/estilos';

export default function FormAlbum({ valores, onSubmit, salvando = false }) {
  const [titulo, setTitulo] = useState(valores?.titulo || '');
  const [artista, setArtista] = useState(valores?.artista || '');
  const [genero, setGenero] = useState(valores?.genero || '');
  const [anoLancamento, setAnoLancamento] = useState(String(valores?.anoLancamento ?? ''));
  const [nota, setNota] = useState(valores?.nota ?? 5);
  const [resenha, setResenha] = useState(valores?.resenha || '');

  function enviar() {
    const ano = Number(anoLancamento);

    if (!titulo.trim() || !artista.trim() || !genero.trim() ||
        !Number.isInteger(ano) || ano < 1 || ano > new Date().getFullYear() + 1 ||
        !Number.isInteger(nota) || nota < 1 || nota > 5) {
      return Alert.alert('Atenção', 'Preencha título, artista, gênero, ano válido e nota de 1 a 5.');
    }

    onSubmit({
      titulo: titulo.trim(), artista: artista.trim(), genero: genero.trim(),
      anoLancamento: ano, nota, resenha: resenha.trim()
    });
  }

  return (
    <View>
      <Text style={estilos.label}>Título</Text>
      <TextInput style={estilos.input} value={titulo} onChangeText={setTitulo} placeholder="Nome do álbum" />
      <Text style={estilos.label}>Artista</Text>
      <TextInput style={estilos.input} value={artista} onChangeText={setArtista} placeholder="Nome do artista" />
      <Text style={estilos.label}>Gênero</Text>
      <TextInput style={estilos.input} value={genero} onChangeText={setGenero} placeholder="Ex.: Rock" />
      <Text style={estilos.label}>Ano de lançamento</Text>
      <TextInput style={estilos.input} value={anoLancamento} onChangeText={setAnoLancamento} placeholder="Ex.: 2001" keyboardType="number-pad" />
      <Text style={estilos.label}>Nota (1 a 5)</Text>
      <View style={estilos.linha}>
        {[1, 2, 3, 4, 5].map((valor) => (
          <TouchableOpacity key={valor} style={[estilos.botaoNota, nota === valor && estilos.notaSelecionada]} onPress={() => setNota(valor)} accessibilityRole="button" accessibilityState={{ selected: nota === valor }}>
            <Text style={[estilos.botaoTexto, nota !== valor && estilos.textoSecundario]}>{valor}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={estilos.label}>Resenha</Text>
      <TextInput style={[estilos.input, estilos.resenha]} value={resenha} onChangeText={setResenha} placeholder="O que achou do álbum?" multiline />
      <TouchableOpacity style={[estilos.botao, salvando && estilos.botaoDesativado]} onPress={enviar} disabled={salvando}>
        <Text style={estilos.botaoTexto}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
      </TouchableOpacity>
    </View>
  );
}
