import { jwtDecode } from 'jwt-decode';

import { createContext, useContext, useEffect, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

const TOKEN_KEY = '@auth_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const HOST = 'https://app-mensajeria-backend.onrender.com/api/v1/';

  useEffect(() => {
    async function loadToken() {
      try {
        const savedToken = await AsyncStorage.getItem(TOKEN_KEY);

        if (savedToken) {
          try {
            const decoded = jwtDecode(savedToken);

            const currentTime = Date.now() / 1000;

            if (decoded.exp && decoded.exp < currentTime) {
              await AsyncStorage.removeItem(TOKEN_KEY);

              setToken(null);
            } else {
              setToken(savedToken);
            }
          } catch (error) {
            console.error('❌ Token inválido:', error);

            await AsyncStorage.removeItem(TOKEN_KEY);

            setToken(null);
          }
        }
      } catch (error) {
        console.error('❌ Error leyendo token:', error);
      } finally {
        setAuthLoading(false);
      }
    }

    loadToken();
  }, []);
  const login = async (newToken) => {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, newToken);

      setToken(newToken);
    } catch (error) {
      console.error('❌ Error guardando token:', error);

      throw error;
    }
  };
  const logout = async () => {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);

      setToken(null);
    } catch (error) {
      console.error('❌ Error eliminando token:', error);

      throw error;
    }
  };
  let userId = null;

  if (token) {
    try {
      const decodedPayload = jwtDecode(token);

      userId = decodedPayload.id;
    } catch (error) {
      console.error('❌ Error decodificando token:', error);
    }
  }

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        token,
        userId,
        login,
        logout,
        isAuthenticated,
        authLoading,
        HOST,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }

  return context;
}
