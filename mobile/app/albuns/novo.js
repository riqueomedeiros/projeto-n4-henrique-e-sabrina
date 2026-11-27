import { useState } from 'react';
import { ScrollView, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import api from '../../lib/api';
import FormAlbum from '../../components/FormAlbum';
import { estilos } from '../../styles/estilos';

export default function NovoAlbum() {
  const [salvando, setSalvando] = useState(false);
  const router = useRouter();

  async function salvar(dados) {
    setSalvando(true);
    try {
      await api.post('/albuns', dados);
      if (router.canGoBack()) router.back();
      else router.replace('/albuns');
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao criar o álbum.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView style={estilos.container} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>Novo álbum</Text>
      <Text style={estilos.subtitulo}>Adicione uma avaliação ao seu diário.</Text>
      <FormAlbum onSubmit={salvar} salvando={salvando} />
    </ScrollView>
  );
}
