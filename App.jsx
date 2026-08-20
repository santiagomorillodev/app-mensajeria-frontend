import './global.css';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/contexts/TokenContext';
import { WebSocketProvider } from './src/contexts/WebsocketContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CurrentUserProvider } from './src/contexts/CurrentUserContext';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <CurrentUserProvider>
            <WebSocketProvider>
              <RootNavigator />
            </WebSocketProvider>
          </CurrentUserProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
