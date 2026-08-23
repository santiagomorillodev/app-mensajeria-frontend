import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './TokenContext';

const CurrentUserContext = createContext();

export function CurrentUserProvider({ children }) {
  const { token, HOST } = useAuth();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        if (!token) return;
        const response = await fetch(`${HOST}me`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error al obtener los datos del usuario');
        }

        const data = await response.json();
        setCurrentUser(data);
      } catch (error) {
        console.error(`Error: ${error}`);
      }
    }

    fetchCurrentUser();
  }, [token, HOST]);

  return (
    <CurrentUserContext.Provider value={{ currentUser, setCurrentUser }}>
      {children}
    </CurrentUserContext.Provider>
  );
}
export function useCurrentUser() {
  const context = useContext(CurrentUserContext);

  if (!context) {
    throw new Error('useCurrentUser debe ser utilizado dentro de un CurrentUserProvider');
  }

  return context;
}
