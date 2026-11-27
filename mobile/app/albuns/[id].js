import { useEffect, useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../lib/api';
import FormAlbum from '../../components/FormAlbum';
import { cores, estilos } from '../../styles/estilos';

export default function EditarAlbum() {
  const { id } = useLocalSearchParams();
  const [album, setAlbum] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      setAlbum(null);
      try {
        const { data } = await api.get('/albuns/' + id);
        setAlbum(data);
      } catch (err) {
        Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao carregar o álbum.');
      } finally {
        setCarregando(false);
      }
    }
    if (id) carregar();
  }, [id]);

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace('/albuns');
  }

  async function salvar(dados) {
    setSalvando(true);
    try {
      await api.put('/albuns/' + id, dados);
      voltar();
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao atualizar o álbum.');
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <View style={estilos.centralizado}><ActivityIndicator size="large" color={cores.roxo} /></View>;
  }

  if (!album) {
    return (
      <View style={estilos.container}>
        <Text style={estilos.vazio}>Álbum não encontrado.</Text>
        <TouchableOpacity style={estilos.botao} onPress={voltar}>
          <Text style={estilos.botaoTexto}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={estilos.container} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>Editar álbum</Text>
      <FormAlbum key={id} valores={album} onSubmit={salvar} salvando={salvando} />
    </ScrollView>
  );
}
