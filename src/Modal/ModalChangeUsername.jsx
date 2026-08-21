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

export default function ModalChangeUsername({ username, visible, onClose, token, host }) {
  const { setCurrentUser } = useCurrentUser();
  const [newUsername, setNewUsername] = useState('');

  const handleClose = () => {
    setNewUsername('');
    onClose();
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append('username', newUsername);

    try {
      const response = await fetch(`${host}update/username`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Error al cambiar el email del usuario');
      }

      console.log(response.status);
      setNewUsername('');
      setCurrentUser((prev) => ({
        ...prev,
        username: newUsername,
      }));
    } catch (error) {
      console.error(`Error: ${error}`);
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
                <Text className="text-2xl font-bold text-white">Cambiar Nombre de Usuario</Text>
                <Text className="text-xs leading-5 text-neutral-400">
                  Tu nombre de usuario es visible para otros miembros dentro de Nexus.
                </Text>
              </View>

              {/* Formulario */}
              <View className="gap-4">
                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">
                    Nuevo nombre de usuario
                  </Text>
                  <TextInput
                    className="rounded-2xl border border-neutral-700 bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500"
                    placeholder="@ejemplo_usuario"
                    placeholderTextColor="#6b7280"
                    value={newUsername}
                    onChangeText={setNewUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Botones de acción */}
              <View className="mt-8 gap-3">
                <TouchableOpacity
                  className="rounded-2xl bg-blue-600 py-4 active:bg-blue-700"
                  onPress={handleSubmit}>
                  <Text className="text-center font-bold text-white">Guardar Cambios</Text>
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
