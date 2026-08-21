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
import { useAuth } from '../contexts/TokenContext';

export default function ModalChangePassword({ name, visible, onClose, host }) {
  const { token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append('new_password', newPassword);
    formData.append('password', currentPassword);

    try {
      const response = await fetch(`${host}update/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Error al cambiar la contraseña');
      }

      console.log(response.status);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error(`Error: ${error}`);
    }
  };

  // http://localhost:8000/api/v1/update/password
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
                <Text className="text-sm font-semibold text-neutral-400">{name} • Nexus</Text>
                <Text className="text-2xl font-bold text-white">Cambiar Contraseña</Text>
                <Text className="text-xs leading-5 text-neutral-400">
                  Tu contraseña debe tener al menos 8 caracteres e incluir una combinación de
                  números y letras. al cambiar la contraseña se cerrara la sesion.
                </Text>
              </View>

              {/* Formulario */}
              <View className="gap-4">
                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">
                    Contraseña actual
                  </Text>
                  <TextInput
                    className="rounded-2xl border border-neutral-700 bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500"
                    placeholder="••••••••••••"
                    placeholderTextColor="#6b7280"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">
                    Nueva contraseña
                  </Text>
                  <TextInput
                    className="rounded-2xl border border-neutral-700 bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500"
                    placeholder="••••••••••••"
                    placeholderTextColor="#6b7280"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">
                    Confirmar nueva contraseña
                  </Text>
                  <TextInput
                    className="rounded-2xl border border-neutral-700 bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500"
                    placeholder="••••••••••••"
                    placeholderTextColor="#6b7280"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={true}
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
                  <Text className="text-center font-bold text-white">Actualizar Contraseña</Text>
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
