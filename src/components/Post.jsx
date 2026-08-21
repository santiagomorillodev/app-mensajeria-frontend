import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Modal, Text, TouchableOpacity, View } from 'react-native';

export default function Post({ avatar_url, id, name, postUrl, likes, content, onDelete }) {
  const [deleteModal, setDeleteModal] = useState(false);

  const handleDeleteConfirm = () => {
    setDeleteModal(false);
    if (onDelete) {
      onDelete(id);
    }
  };

  return (
    <View className="mb-10 gap-3">
      <View className="mb-3 flex-row items-center justify-between px-3">
        <View className="flex-row items-center">
          <Image
            source={{
              uri: avatar_url,
            }}
            className="mr-3 h-14 w-14 rounded-full"
          />

          <Text className="text-xl font-bold text-white">{name}</Text>
        </View>

        {/* CORRECCIÓN 1: Ahora abrimos el modal local con setDeleteModal(true) */}
        <TouchableOpacity onPress={() => setDeleteModal(true)}>
          <Ionicons name="trash" size={24} color="#fff" className="p-3" />
        </TouchableOpacity>
      </View>

      {postUrl && (
        <Image
          source={{
            uri: postUrl,
          }}
          className="aspect-square w-full rounded-lg bg-slate-700"
          resizeMode="cover"
        />
      )}

      <View className="flex-row items-center gap-2">
        <TouchableOpacity>
          <Ionicons className="ml-3" name="heart-outline" size={24} color="#fff" />
        </TouchableOpacity>

        <Text className="text-white">{likes ? likes.length : 0}</Text>
      </View>

      {content && <Text className="ml-3 text-white">{content}</Text>}

      {/* CORRECCIÓN 2: Estructura del Modal para Bottom Sheet limpia */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={deleteModal}
        onRequestClose={() => setDeleteModal(false)}>
        <View className="flex-1 justify-end bg-black/70">
          <View className="elevation-5 z-10 w-full gap-4 rounded-t-3xl bg-neutral-800 p-6 pb-8">
            {/* Tirador/Indicador superior opcional para diseño */}
            <View className="mb-1 h-1.5 w-12 self-center rounded-full bg-neutral-600" />

            {postUrl !== null && postUrl !== undefined ? (
              <View>
                <Image
                  source={{
                    uri: postUrl,
                  }}
                  className="aspect-square w-full rounded-lg bg-slate-700"
                  resizeMode="cover"
                />

                <View className="flex-row">
                  <Ionicons className="ml-3" name="heart-outline" size={24} color="#fff" />
                  <Text className="text-white">{likes ? likes.length : 0}</Text>
                </View>
                <Text className="mb-3 ml-3 text-white">{content}</Text>
              </View>
            ) : (
              <View>
                <Text className="mb-3 ml-3 text-white">{content}</Text>
                <View className="flex-row">
                  <Ionicons className="ml-3" name="heart-outline" size={24} color="#fff" />
                  <Text className="text-white">{likes ? likes.length : 0}</Text>
                </View>
              </View>
            )}

            <Text className="text-center text-lg font-semibold text-white">
              ¿Quieres borrar la publicación?
            </Text>

            <View className="mt-2 flex-row gap-3">
              <TouchableOpacity
                className="flex-1 items-center justify-center rounded-xl bg-neutral-700 py-3"
                onPress={() => setDeleteModal(false)}>
                <Text className="font-semibold text-gray-300">Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 items-center justify-center rounded-xl bg-red-600 py-3"
                onPress={handleDeleteConfirm}>
                <Text className="font-semibold text-white">Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
