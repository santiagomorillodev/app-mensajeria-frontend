import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import DrawerNavigator from './DrawerNavigator';
import ProfileScreen from '../screens/ProfileScreen';
import PublicProfileScreen from '../screens/PublicProfileScreen';
import FollowingListScreen from '../screens/FollowingListScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainApp" component={DrawerNavigator} />
        <Stack.Screen name="MainDrawer" component={DrawerNavigator} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen
          name="PublicProfile"
          component={PublicProfileScreen}
          options={{ headerShown: true }}
        />
        <Stack.Screen name="Amigos" component={FollowingListScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
