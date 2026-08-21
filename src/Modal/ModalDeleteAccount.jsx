import React, { useState } from 'react';
import {
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useCurrentUser } from '../contexts/CurrentUserContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

export default function ModalDeleteAccount({ username, visible, onClose, token, host }) {
  const { setCurrentUser } = useCurrentUser();
  const [InputUsername, setInputUsername] = useState('');
  const navigation = useNavigation();

  const handleClose = () => {
    setInputUsername('');
    onClose();
  };

  const handleDeleteAccount = async () => {
    if (InputUsername !== username) return;
    try {
      const response = await fetch(`${host}delete/account`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al eliminar la cuenta');
      }

      // 1. Limpiar token y datos de usuario locales
      await AsyncStorage.removeItem('token'); // O localStorage.removeItem('token') en web
      setCurrentUser(null);

      // 2. Redirigir a la pantalla de Login
      // Si usas React Navigation (React Native):
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });

      // Si usas React Router (Web):
      // navigate('/login');
    } catch (error) {
      console.error(`Error al eliminar la cuenta: ${error}`);
    }
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <Pressable className="flex-1 justify-end bg-black/60" onPress={handleClose}>
          <Pressable
            className="rounded-t-3xl border-t border-neutral-800 bg-neutral-900 p-6 shadow-2xl"
            onPress={(e) => e.stopPropagation()}>
            {/* Indicador superior */}
            <View className="mb-4 items-center">
              <View className="h-1.5 w-12 rounded-full bg-neutral-700" />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Encabezado */}
              <View className="mb-6 gap-2">
                <Text className="text-sm font-semibold text-neutral-400">{username} • Nexus</Text>
                <Text className="text-2xl font-bold text-white">
                  Eliminar permanentemente la cuenta
                </Text>
                <Text className="text-xs leading-5 text-neutral-400">
                  Si estas seguro de que quieres eliminar tu cuenta escribe tu usuario para
                  confirmar la accion.
                </Text>
              </View>

              {/* Formulario */}
              <View className="gap-4">
                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">
                    Nombre de usuario
                  </Text>
                  <TextInput
                    className="rounded-2xl border border-neutral-700 bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500"
                    placeholder="Confirmar"
                    placeholderTextColor="#6b7280"
                    value={InputUsername}
                    onChangeText={setInputUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Botones de acción */}
              <View className="mt-8 gap-3">
                <TouchableOpacity
                  className="rounded-2xl bg-red-600 py-4 active:bg-red-700"
                  onPress={handleDeleteAccount}>
                  <Text className="text-center font-bold text-white">Eliminar cuenta</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="rounded-2xl border border-neutral-700 bg-neutral-800 py-3.5 active:bg-neutral-700"
                  onPress={handleClose}>
                  <Text className="text-center font-semibold text-neutral-300">Cancelar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
