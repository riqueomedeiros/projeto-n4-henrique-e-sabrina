import { useCallback, useContext, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import api from '../../lib/api';
import { AuthContext } from '../../lib/auth';
import { cores, estilos } from '../../styles/estilos';

export default function ListaAlbuns() {
  const [albuns, setAlbuns] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const { usuario, logout } = useContext(AuthContext);
  const router = useRouter();

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get('/albuns');
      setAlbuns(data);
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao carregar os álbuns.');
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  function excluir(album) {
    Alert.alert('Excluir álbum', 'Deseja excluir "' + album.titulo + '"?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: async () => {
          try {
            await api.delete('/albuns/' + album._id);
            await carregar();
          } catch (err) {
            Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao excluir o álbum.');
          }
        }
      }
    ]);
  }

  async function sair() {
    try {
      await logout();
    } catch {
      Alert.alert('Erro', 'Não foi possível encerrar a sessão.');
    }
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Olá, {usuario.nome}!</Text>
      <Text style={estilos.subtitulo}>Sua coleção de álbuns musicais.</Text>
      <TouchableOpacity style={estilos.botao} onPress={() => router.push('/albuns/novo')}>
        <Text style={estilos.botaoTexto}>Novo Álbum</Text>
      </TouchableOpacity>
      {usuario.role === 'admin' && (
        <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => router.push('/usuarios')}>
          <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Aprovar Usuários</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={sair}>
        <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Sair</Text>
      </TouchableOpacity>
      {carregando && <ActivityIndicator color={cores.roxo} />}
      <FlatList
        style={{ marginTop: 14 }}
        contentContainerStyle={estilos.conteudo}
        data={albuns}
        keyExtractor={(item) => String(item._id)}
        refreshing={carregando}
        onRefresh={carregar}
        ListEmptyComponent={!carregando ? <Text style={estilos.vazio}>Nenhum álbum cadastrado.</Text> : null}
        renderItem={({ item }) => (
          <View style={estilos.painel}>
            <Text style={estilos.nomeAlbum}>{item.titulo}</Text>
            <Text style={estilos.texto}>{item.artista}</Text>
            <Text style={estilos.texto}>{item.genero} · {item.anoLancamento}</Text>
            <Text style={estilos.nota}>★ {item.nota}/5</Text>
            <Text style={estilos.texto}>{item.resenha || 'Sem resenha.'}</Text>
            <View style={estilos.linha}>
              <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => router.push('/albuns/' + item._id)}>
                <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[estilos.botao, estilos.botaoPerigo]} onPress={() => excluir(item)}>
                <Text style={estilos.botaoTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}
