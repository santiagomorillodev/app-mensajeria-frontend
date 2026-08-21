import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import ModalChangeEmail from '../Modal/ModalChangeEmail';
import ModalChangePassword from '../Modal/ModalChangePassword';
import ModalChangeUsername from '../Modal/ModalChangeUsername';
import { useCurrentUser } from '../contexts/CurrentUserContext';
import { useAuth } from '../contexts/TokenContext';
import ModalDeleteAccount from '../Modal/ModalDeleteAccount';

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
      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('email')}>
        <Text className="text-lg font-semibold text-white">Cambiar correo electrónico</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          En esta sección puedes hacer el cambio de tu correo electrónico
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('password')}>
        <Text className="text-lg font-semibold text-white">Cambiar contraseña</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          En esta sección puedes hacer el cambio de tu contraseña
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('username')}>
        <Text className="text-lg font-semibold text-white">Cambiar nombre de usuario</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          Actualiza tu identificador visible en la plataforma
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="border-b border-neutral-800 px-4 py-4 active:bg-neutral-800/50"
        onPress={() => setActiveModal('deleteAccount')}>
        <Text className="text-lg font-semibold text-white">Eliminar cuenta</Text>
        <Text className="mt-1 text-sm text-neutral-400">
          Aqui puedes borrar permanentemente tu cuenta
        </Text>
      </TouchableOpacity>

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
      <ModalDeleteAccount
        visible={activeModal === 'deleteAccount'}
        username={currentUser.username}
        token={token}
        host={HOST}
        onClose={handleCloseModal}
      />
    </View>
  );
}
