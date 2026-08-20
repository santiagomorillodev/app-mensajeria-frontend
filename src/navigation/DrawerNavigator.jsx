import { createDrawerNavigator } from '@react-navigation/drawer';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PublicProfileScreen from '../screens/PublicProfileScreen';
import FollowingListScreen from '../screens/FollowingListScreen';
import ChatDetail from '../components/ChatDetail';

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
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
