import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import api from '../lib/api';
import { estilos } from '../styles/estilos';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function cadastrar() {
    if (!nome.trim() || !email.trim() || senha.length < 6) {
      return Alert.alert('Atenção', 'Informe nome, e-mail e senha com pelo menos 6 caracteres.');
    }

    setCarregando(true);
    try {
      await api.post('/usuarios/registrar', { nome: nome.trim(), email: email.trim(), senha });
      Alert.alert('Cadastro realizado', 'Aguarde a aprovação do administrador para entrar.', [
        { text: 'OK', onPress: () => router.replace('/') }
      ]);
    } catch (err) {
      Alert.alert('Erro no cadastro', err.response?.data?.mensagem || 'Não foi possível cadastrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={estilos.container} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo}>Criar conta</Text>
      <Text style={estilos.subtitulo}>Seu acesso depende da aprovação do administrador.</Text>
      <Text style={estilos.label}>Nome</Text>
      <TextInput style={estilos.input} placeholder="Nome completo" value={nome} onChangeText={setNome} />
      <Text style={estilos.label}>E-mail</Text>
      <TextInput style={estilos.input} placeholder="Seu e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={estilos.label}>Senha</Text>
      <TextInput style={estilos.input} placeholder="Mínimo de 6 caracteres" value={senha} onChangeText={setSenha} secureTextEntry />
      <TouchableOpacity style={[estilos.botao, carregando && estilos.botaoDesativado]} disabled={carregando} onPress={cadastrar}>
        <Text style={estilos.botaoTexto}>{carregando ? 'Cadastrando...' : 'Cadastrar'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[estilos.botao, estilos.botaoSecundario]} onPress={() => router.replace('/')}>
        <Text style={[estilos.botaoTexto, estilos.textoSecundario]}>Voltar ao login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
