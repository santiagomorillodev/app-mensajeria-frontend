import React from 'react';
import { View } from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext'; // Importa tu context si tienes método de logout

import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PublicProfileScreen from '../screens/PublicProfileScreen';
import FollowingListScreen from '../screens/FollowingListScreen';
import ChatDetail from '../components/ChatDetail';

const Drawer = createDrawerNavigator();

// Componente personalizado para el menú
function CustomDrawerContent(props) {
  const { logout } = useAuth();

  const handleLogout = async () => {
    // 1. Limpias las credenciales en tu Context
    if (logout) {
      await logout();
    }

    // 2. Reseteas el Stack principal hacia la pantalla de Login
    const rootNavigation = props.navigation.getParent();
    if (rootNavigation) {
      rootNavigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      <View className="border-t border-neutral-800 p-4 pb-6">
        <DrawerItem
          label="Cerrar Sesión"
          labelStyle={{ color: '#ef4444', fontWeight: '600', fontSize: 16 }}
          icon={({ size }) => <Ionicons name="log-out-outline" size={size} color="#ef4444" />}
          onPress={handleLogout}
        />
      </View>
    </View>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#171717',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTintColor: '#ffffff',

        // Estilos del menú lateral
        drawerStyle: {
          backgroundColor: '#171717',
          width: 280,
        },
        drawerActiveTintColor: '#ffffff',
        drawerActiveBackgroundColor: '#262626',
        drawerInactiveTintColor: '#9ca3af',
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '600',
        },
      }}>
      <Drawer.Screen name="Inicio" component={HomeScreen} />
      <Drawer.Screen name="Perfil" component={ProfileScreen} />
      <Drawer.Screen name="Amigos" component={FollowingListScreen} />
      <Drawer.Screen name="Configuracion" component={SettingsScreen} />

      <Drawer.Screen
        name="PublicProfile"
        component={PublicProfileScreen}
        options={({ route }) => ({
          title: route.params?.userName || 'Perfil de Usuario',
          headerShown: true,
          drawerItemStyle: { display: 'none' },
        })}
      />

      <Drawer.Screen
        name="ChatDetail"
        component={ChatDetail}
        options={({ route }) => ({
          title: route.params?.userName || 'Perfil de Usuario',
          headerShown: false,
          drawerItemStyle: { display: 'none' },
        })}
      />
    </Drawer.Navigator>
  );
}
