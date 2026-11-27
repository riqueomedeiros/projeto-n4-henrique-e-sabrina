const fs = require('fs');
const path = require('path');

const arquivos = {
  "mobile/.env.example": `EXPO_PUBLIC_API_URL=http://localhost:3000
`,

  "mobile/.gitignore": `node_modules/
.expo/
dist/
.env
.env.local
`,

  "mobile/app/_layout.js": `import { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthContext, AuthProvider } from '../lib/auth';
import { cores, estilos } from '../styles/estilos';

function Rotas() {
  const { token, usuario, carregando } = useContext(AuthContext);

  if (carregando) {
    return <View style={estilos.centralizado}><ActivityIndicator size="large" color={cores.roxo} /></View>;
  }

  const autenticado = Boolean(token && usuario);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: cores.escuro },
        headerTintColor: cores.branco,
        headerTitleStyle: { fontWeight: 'bold' }
      }}>
        <Stack.Protected guard={!autenticado}>
          <Stack.Screen name="index" options={{ title: 'SoundRate' }} />
          <Stack.Screen name="cadastro" options={{ title: 'Cadastro' }} />
        </Stack.Protected>
        <Stack.Protected guard={autenticado}>
          <Stack.Screen name="albuns/index" options={{ title: 'Meus álbuns', headerBackVisible: false }} />
          <Stack.Screen name="albuns/novo" options={{ title: 'Novo álbum' }} />
          <Stack.Screen name="albuns/[id]" options={{ title: 'Editar álbum' }} />
        </Stack.Protected>
        <Stack.Protected guard={autenticado && usuario?.role === 'admin'}>
          <Stack.Screen name="usuarios" options={{ title: 'Aprovações' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <Rotas />
    </AuthProvider>
  );
}
`,

  "mobile/app/albuns/[id].js": `import { useEffect, useState } from 'react';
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
`,

  "mobile/app/albuns/index.js": `import { useCallback, useContext, useState } from 'react';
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
`,

  "mobile/app/albuns/novo.js": `import { useState } from 'react';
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
`,

  "mobile/app/cadastro.js": `import { useState } from 'react';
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
`,

  "mobile/app/index.js": `import { useContext, useState } from 'react';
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
`,

  "mobile/app/usuarios.js": `import { useCallback, useContext, useState } from 'react';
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
`,

  "mobile/app.json": `{
  "expo": {
    "name": "SoundRate",
    "slug": "soundrate",
    "version": "1.0.0",
    "orientation": "portrait",
    "scheme": "soundrate",
    "plugins": ["expo-router"],
    "android": {
      "package": "com.grupo.soundrate"
    }
  }
}
`,

  "mobile/babel.config.js": `module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo']
  };
};
`,

  "mobile/components/FormAlbum.js": `import { useState } from 'react';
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
`,

  "mobile/eas.json": `{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
`,

  "mobile/lib/api.js": `import axios from 'axios';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = 'Bearer ' + token;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export default api;
`,

  "mobile/lib/auth.js": `import { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken } from './api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function restaurar() {
      try {
        const sessao = await AsyncStorage.getItem('sessaoSoundRate');
        if (sessao) {
          const dados = JSON.parse(sessao);
          if (dados.token && dados.usuario) {
            setAuthToken(dados.token);
            setToken(dados.token);
            setUsuario(dados.usuario);
          }
        }
      } catch (err) {
        console.log('Não foi possível restaurar a sessão');
      } finally {
        setCarregando(false);
      }
    }
    restaurar();
  }, []);

  async function login(token, usuario) {
    await AsyncStorage.setItem('sessaoSoundRate', JSON.stringify({ token, usuario }));
    setAuthToken(token);
    setToken(token);
    setUsuario(usuario);
  }

  async function logout() {
    await AsyncStorage.removeItem('sessaoSoundRate');
    setAuthToken(null);
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ token, usuario, carregando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
`,

  "mobile/package.json": `{
  "name": "soundrate-mobile",
  "version": "1.0.0",
  "private": true,
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios"
  },
  "dependencies": {
    "@react-native-async-storage/async-storage": "2.2.0",
    "axios": "^1.7.9",
    "expo": "~54.0.33",
    "expo-constants": "~18.0.13",
    "expo-linking": "~8.0.11",
    "expo-router": "~6.0.23",
    "expo-status-bar": "~3.0.9",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-native": "0.81.5",
    "react-native-safe-area-context": "~5.6.0",
    "react-native-screens": "~4.16.0"
  },
  "devDependencies": {
    "@babel/core": "^7.25.2",
    "babel-preset-expo": "~54.0.10"
  }
}
`,

  "mobile/styles/estilos.js": `import { StyleSheet } from 'react-native';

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
`,

};

for (const [nome, conteudo] of Object.entries(arquivos)) {
  const destino = path.join(__dirname, nome);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, conteudo, 'utf8');
  console.log('Criado: ' + nome);
}
