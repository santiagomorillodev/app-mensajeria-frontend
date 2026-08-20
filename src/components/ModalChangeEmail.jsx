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

export default function ModalChangeEmail({ name, visible, onClose, email, token, host }) {
  const [currentEmail, setCurrentEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  // Limpia los campos antes de cerrar
  const handleClose = () => {
    setCurrentEmail('');
    setNewEmail('');
    setPassword('');
    onClose();
  };

  const handleSubmit = async () => {
    if (currentEmail !== email) {
      setError(true);
    }

    const formData = new FormData();
    formData.append('email', newEmail);

    try {
      const response = await fetch(`${host}update/email`, {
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

      setCurrentEmail('');
      setNewEmail('');
      setPassword('');
      setError(false);
    } catch (error) {
      console.error(`Error: ${error}`);
    }
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={handleClose}>
      {/* KeyboardAvoidingView para que el teclado no tape los inputs en iOS */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        {/* Fondo oscuro semitransparente que permite cerrar al tocar fuera */}
        <Pressable className="flex-1 justify-end bg-black/60" onPress={handleClose}>
          {/* Contenido de la Modal (Bottom Sheet) */}
          <Pressable
            className="rounded-t-3xl border-t border-neutral-800 bg-neutral-900 p-6 shadow-2xl"
            onPress={(e) => e.stopPropagation()} // Evita cerrar al presionar el contenido
          >
            {/* Indicador superior deslizable */}
            <View className="mb-4 items-center">
              <View className="h-1.5 w-12 rounded-full bg-neutral-700" />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Encabezado */}
              <View className="mb-6 gap-2">
                <Text className="text-sm font-semibold text-neutral-400">{name} • Nexus</Text>
                <Text className="text-2xl font-bold text-white">Cambio de Email</Text>
                <Text className="text-xs leading-5 text-neutral-400">
                  Ingresa tu nueva dirección de correo electrónico. Te enviaremos un enlace de
                  verificación para confirmar el cambio.
                </Text>
              </View>

              {/* Formulario */}
              <View className="gap-4">
                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">Correo actual</Text>
                  <TextInput
                    className={`rounded-2xl border ${error === false ? 'border-neutral-700' : 'border-red-700'} bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500`}
                    placeholder="ejemplo@nexus.com"
                    placeholderTextColor="#6b7280"
                    value={currentEmail}
                    onChangeText={setCurrentEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">Nuevo correo</Text>
                  <TextInput
                    className={`rounded-2xl border ${error === false ? 'border-neutral-700' : 'border-red-700'} bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500`}
                    placeholder="nuevo@nexus.com"
                    placeholderTextColor="#6b7280"
                    value={newEmail}
                    onChangeText={setNewEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View>
                  <Text className="mb-1.5 text-xs font-medium text-neutral-300">Contraseña</Text>
                  <TextInput
                    className={`rounded-2xl border ${error === false ? 'border-neutral-700' : 'border-red-700'} bg-neutral-800 px-4 py-3.5 text-white focus:border-blue-500`}
                    placeholder="••••••••••••"
                    placeholderTextColor="#6b7280"
                    value={password}
                    onChangeText={setPassword}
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
                  <Text className="text-center font-bold text-white">Enviar verificación</Text>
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
