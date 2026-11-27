import { createContext, useEffect, useState } from 'react';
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
