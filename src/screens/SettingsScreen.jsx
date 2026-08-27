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
    <View className="flex-1 gap-5 bg-slate-200 px-3 py-5">
      <TouchableOpacity
        className=" elevation-lg rounded-3xl bg-white px-4 py-4 shadow shadow-black active:bg-neutral-800/50"
        onPress={() => setActiveModal('email')}>
        <Text className="font-poppinsSemiBold text-lg text-neutral-800">
          Cambiar correo electrónico
        </Text>
        <Text className="font-poppins mt-1 text-sm text-neutral-600">
          En esta sección puedes hacer el cambio de tu correo electrónico
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className=" elevation-lg rounded-3xl bg-white px-4 py-4 shadow shadow-black/70 active:bg-neutral-800/50"
        onPress={() => setActiveModal('password')}>
        <Text className="font-poppinsSemiBold text-lg text-neutral-800">Cambiar contraseña</Text>
        <Text className="font-poppins mt-1 text-sm text-neutral-600">
          En esta sección puedes hacer el cambio de tu contraseña
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className=" elevation-lg rounded-3xl bg-white px-4 py-4 shadow shadow-black/70 active:bg-neutral-800/50"
        onPress={() => setActiveModal('username')}>
        <Text className="font-poppinsSemiBold text-lg text-neutral-800">
          Cambiar nombre de usuario
        </Text>
        <Text className="font-poppins mt-1 text-sm text-neutral-600">
          Actualiza tu identificador visible en la plataforma
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className=" elevation-lg rounded-3xl bg-white px-4 py-4 shadow shadow-black/70 active:bg-neutral-800/50"
        onPress={() => setActiveModal('deleteAccount')}>
        <Text className="font-poppinsSemiBold text-lg text-neutral-800">Eliminar cuenta</Text>
        <Text className="font-poppins mt-1 text-sm text-neutral-600">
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
