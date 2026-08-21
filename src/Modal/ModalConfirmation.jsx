import React, { useEffect } from 'react';
import { Modal, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ModalConfirmation({ visibility, setVisibility, message }) {
  useEffect(() => {
    if (visibility) {
      const timer = setTimeout(() => {
        setVisibility(false);
      }, 1000); // Se cierra automáticamente tras 1 segundo

      return () => clearTimeout(timer);
    }
  }, [visibility, setVisibility]);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visibility}
      onRequestClose={() => setVisibility(false)}>
      <View className="flex-1 items-center justify-center bg-black/70 p-5">
        <View className="w-full max-w-sm items-center gap-3 rounded-2xl bg-neutral-800 p-6">
          {/* Ícono de confirmación verde */}
          <Ionicons name="checkmark-circle" size={54} color="#22c55e" />

          <Text className="text-center text-base font-medium text-white">{message}</Text>
        </View>
      </View>
    </Modal>
  );
}
