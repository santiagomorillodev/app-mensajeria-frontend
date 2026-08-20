import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/TokenContext';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('gaspi');
  const [password, setPassword] = useState('1234');
  const { login, HOST } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    try {
      const response = await fetch(`${HOST}login`, {
        method: 'POST',
        body: formData,
      });

      console.log(response.status);

      if (response.ok) {
        const data = await response.json();
        login(data);
        navigation.replace('MainApp');
      } else {
        const errorData = await response.json();
        console.error('Login failed:', errorData);
      }
    } catch (error) {
      console.error('Network error:', error);
    }
  }
  return (
    <SafeAreaView className="flex-1" edges={['top']}>
      <View className="flex-1 items-center justify-center bg-neutral-900 p-5">
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-md">
          <Text className="mb-6 text-center text-2xl font-bold">Iniciar Sesión</Text>

          <TextInput
            className="mb-4 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 text-neutral-800 focus:border-blue-500"
            placeholder="username"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            className="mb-4 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 text-neutral-800 focus:border-blue-500"
            placeholder="Contraseña"
            placeholderTextColor="#94a3b8"
            keyboardType="password"
            secureTextEntry={true}
            autoCapitalize="none"
            autoCorrect={false}
            value={password}
            onChangeText={setPassword}
          />
          <Pressable
            className="mb-4 w-full items-center rounded-lg bg-blue-500 py-3 active:bg-blue-700"
            onPress={handleSubmit}>
            <Text className="text-white">Ingresar</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
