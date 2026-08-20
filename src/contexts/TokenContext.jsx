import { jwtDecode } from 'jwt-decode';
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const HOST = 'https://app-mensajeria-backend.onrender.com/api/v1/';
  // const HOST = 'http://10.0.2.2:8000/api/v1/';

  // Derivamos el userId directamente en cada render sin usar useEffect ni useState
  let userId = null;
  if (token) {
    try {
      const decodedPayload = jwtDecode(token);
      userId = decodedPayload.id;
    } catch (error) {
      console.error('Error al decodificar el token:', error);
    }
  }

  const login = (newToken) => {
    setToken(newToken);
  };

  const logout = () => {
    setToken(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, userId, login, logout, isAuthenticated, HOST }}>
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
