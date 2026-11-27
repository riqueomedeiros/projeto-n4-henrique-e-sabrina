import { useCallback, useContext, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import api from '../lib/api';
import { AuthContext } from '../lib/auth';
import { cores, estilos } from '../styles/estilos';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [alterando, setAlterando] = useState(null);
  const { usuario } = useContext(AuthContext);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get('/usuarios');
      setUsuarios(data);
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao listar usuários.');
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function alterarAprovacao(conta) {
    setAlterando(conta._id);
    try {
      await api.patch('/usuarios/' + conta._id + '/aprovar', { aprovado: !conta.aprovado });
      await carregar();
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.mensagem || 'Erro ao alterar aprovação.');
    } finally {
      setAlterando(null);
    }
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Aprovações</Text>
      <Text style={estilos.subtitulo}>Gerencie o acesso dos usuários ao SoundRate.</Text>
      {carregando && <ActivityIndicator color={cores.roxo} />}
      <FlatList
        data={usuarios}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={estilos.conteudo}
        refreshing={carregando}
        onRefresh={carregar}
        ListEmptyComponent={!carregando ? <Text style={estilos.vazio}>Nenhum usuário encontrado.</Text> : null}
        renderItem={({ item }) => (
          <View style={estilos.painel}>
            <Text style={estilos.nomeAlbum}>{item.nome}</Text>
            <Text style={estilos.texto}>{item.email}</Text>
            <Text style={estilos.texto}>{item.role === 'admin' ? 'Administrador' : 'Usuário'}</Text>
            <Text style={item.aprovado ? estilos.aprovado : estilos.pendente}>
              {item.aprovado ? 'Aprovado' : 'Pendente / bloqueado'}
            </Text>
            {item._id === usuario.id ? <Text style={estilos.texto}>Sua conta</Text> : (
              <TouchableOpacity
                style={[estilos.botao, item.aprovado && estilos.botaoPerigo, alterando !== null && estilos.botaoDesativado]}
                disabled={alterando !== null}
                onPress={() => alterarAprovacao(item)}
              >
                <Text style={estilos.botaoTexto}>{alterando === item._id ? 'Atualizando...' : item.aprovado ? 'Bloquear' : 'Aprovar'}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}
