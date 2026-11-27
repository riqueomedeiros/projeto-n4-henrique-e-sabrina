import { useContext } from 'react';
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
