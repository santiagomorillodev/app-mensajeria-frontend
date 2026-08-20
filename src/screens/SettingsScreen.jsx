import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import ModalChangeEmail from '../components/ModalChangeEmail';
import ModalChangePassword from '../components/ModalChangePassword';
import ModalChangeUsername from '../components/ModalChangeUsername';
import { useCurrentUser } from '../contexts/CurrentUserContext';
import { useAuth } from '../contexts/TokenContext';

export default function SettingsScreen() {
  const { token, HOST } = useAuth();
  const { currentUser } = useCurrentUser();
  const [activeModal, setActiveModal] = useState(null);

  const handleCloseModal = () => {
    setActiveModal(null);
  };

  const userName = currentUser?.name ?? 'Usuario';

  return (
    <View className="flex-1 bg-neutral-900">
      {/* Opción 1: Email */}
      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('email')}>
        <Text className="text-lg font-semibold text-white">Cambiar correo electrónico</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          En esta sección puedes hacer el cambio de tu correo electrónico
        </Text>
      </TouchableOpacity>

      {/* Opción 2: Password */}
      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('password')}>
        <Text className="text-lg font-semibold text-white">Cambiar contraseña</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          En esta sección puedes hacer el cambio de tu contraseña
        </Text>
      </TouchableOpacity>

      {/* Opción 3: Username */}
      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('username')}>
        <Text className="text-lg font-semibold text-white">Cambiar nombre de usuario</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          Actualiza tu identificador visible en la plataforma
        </Text>
      </TouchableOpacity>

      {/* Modales */}
      <ModalChangeEmail
        visible={activeModal === 'email'}
        name={userName}
        email={currentUser.email}
        token={token}
        host={HOST}
        onClose={handleCloseModal}
      />

      <ModalChangePassword
        visible={activeModal === 'password'}
        name={userName}
        token={token}
        host={HOST}
        onClose={handleCloseModal}
      />

      <ModalChangeUsername
        visible={activeModal === 'username'}
        username={userName}
        token={token}
        host={HOST}
        onClose={handleCloseModal}
      />
    </View>
  );
}
