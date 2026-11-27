import { useContext, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import api from '../lib/api';
import { AuthContext } from '../lib/auth';
import { estilos } from '../styles/estilos';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { login } = useContext(AuthContext);
  const router = useRouter();

  function preencher(emailTeste) {
    setEmail(emailTeste);
    setSenha('123456');
  }

  async function entrar() {
    if (!email.trim() || !senha) {
      return Alert.alert('Atenção', 'Informe o e-mail e a senha.');
    }

    setCarregando(true);
    try {
      const { data } = await api.post('/usuarios/login', { email: email.trim(), senha });
      await login(data.token, data.usuario);
    } catch (err) {
      Alert.alert('Erro ao entrar', err.response?.data?.mensagem || 'Verifique a conexão com a API.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={estilos.container} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>♫ SoundRate</Text>
      <Text style={estilos.subtitulo}>Seu diário de avaliações musicais.</Text>
      <View style={estilos.painel}>
        <Text style={estilos.label}>E-mail</Text>
        <TextInput style={estilos.input} placeholder="Seu e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Text style={estilos.label}>Senha</Text>
        <TextInput style={estilos.input} placeholder="Sua senha" value={senha} onChangeText={setSenha} secureTextEntry />
        <TouchableOpacity style={[estilos.botao, carregando && estilos.botaoDesativado]} disabled={carregando} onPress={entrar}>
          <Text style={estilos.botaoTexto}>{carregando ? 'Entrando...' : 'Entrar'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => router.push('/cadastro')}>
          <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Criar conta</Text>
        </TouchableOpacity>
      </View>
      <Text style={estilos.label}>Contas de teste</Text>
      <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => preencher('admin@teste.com')}>
        <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Administrador</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => preencher('usuario@teste.com')}>
        <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Usuário</Text>
      </TouchableOpacity>
      <Text style={estilos.rodape}>Henrique de Oliveira Medeiros e Sabrina Franca Costa</Text>
    </ScrollView>
  );
}
