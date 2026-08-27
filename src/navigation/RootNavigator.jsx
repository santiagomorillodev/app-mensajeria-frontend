import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/TokenContext';

import LoginScreen from '../screens/LoginScreen';
import DrawerNavigator from './DrawerNavigator';
// Importamos las pantallas que no van en el menú lateral
import PublicProfileScreen from '../screens/PublicProfileScreen';
import ChatDetail from '../components/ChatDetail';

const Stack = createNativeStackNavigator();
const TransparentTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

export default function RootNavigator() {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return null;
  }

  return (
    <NavigationContainer theme={TransparentTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="MainApp" component={DrawerNavigator} />

            <Stack.Screen name="PublicProfile" component={PublicProfileScreen} />
            <Stack.Screen name="ChatDetail" component={ChatDetail} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
