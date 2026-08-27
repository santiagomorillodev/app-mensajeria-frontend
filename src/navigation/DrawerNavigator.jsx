import React from 'react';
import { View } from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
} from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';

import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FollowingListScreen from '../screens/FollowingListScreen';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('❌ Error cerrando sesión:', error);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        {props.state.routes.map((route, index) => {
          const descriptor = props.descriptors[route.key];
          const options = descriptor.options;
          const focused = props.state.index === props.state.routes.indexOf(route);

          return (
            <DrawerItem
              key={route.key}
              label={options.drawerLabel || options.title || route.name}
              focused={focused}
              activeTintColor={options.drawerActiveTintColor}
              inactiveTintColor={options.drawerInactiveTintColor}
              activeBackgroundColor={options.drawerActiveBackgroundColor}
              inactiveBackgroundColor={options.drawerInactiveBackgroundColor}
              labelStyle={options.drawerLabelStyle}
              icon={options.drawerIcon}
              style={[
                options.drawerItemStyle,
                focused && {
                  elevation: 6,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                },
              ]}
              onPress={() => {
                const event = props.navigation.emit({
                  type: 'drawerItemPress',
                  target: route.key,
                  canPreventDefault: true,
                });

                if (!event.defaultPrevented) {
                  props.navigation.navigate(route.name, route.params);
                }
              }}
            />
          );
        })}
      </DrawerContentScrollView>

      <View className="elevation-lg bg-white p-4 pb-6 shadow shadow-black/90">
        <DrawerItem
          label="Cerrar Sesión"
          labelStyle={{
            color: '#ef4444',
            fontWeight: '600',
            fontSize: 16,
          }}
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
          backgroundColor: '#e2e8f0',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTintColor: '#171717',
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: '600',
        },
        drawerStyle: {
          backgroundColor: '#e2e8f0',
          width: 280,
        },
        drawerActiveTintColor: '#333333',
        drawerActiveBackgroundColor: '#ffffff',
        drawerInactiveTintColor: '#000000',
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '500',
        },
      }}>
      <Drawer.Screen name="Mensages" component={HomeScreen} />
      <Drawer.Screen name="Perfil" component={ProfileScreen} options={{ headerShown: false }} />
      <Drawer.Screen name="Amigos" component={FollowingListScreen} />
      <Drawer.Screen name="Configuracion" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}
