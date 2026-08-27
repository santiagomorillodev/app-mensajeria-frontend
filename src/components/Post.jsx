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
    <View className="mb-6 px-4">
      <View className="elevation-lg rounded-3xl bg-white p-4 shadow shadow-black/70">
        <View className="mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Image
              source={{
                uri: avatar_url,
              }}
              className="mr-3 h-12 w-12 rounded-full"
            />
            <Text className="font-poppinsBold text-lg text-neutral-900">{name}</Text>
          </View>

          <TouchableOpacity onPress={() => setDeleteModal(true)}>
            <Ionicons name="trash" size={22} color="#1f2937" className="p-2" />
          </TouchableOpacity>
        </View>

        {content && <Text className="font-poppinsSemiBold mb-3 text-neutral-800">{content}</Text>}

        {postUrl && (
          <Image
            source={{
              uri: postUrl,
            }}
            className="aspect-square w-full rounded-2xl bg-slate-300"
            resizeMode="cover"
          />
        )}

        <View className="mt-3 flex-row items-center gap-2">
          <TouchableOpacity>
            <Ionicons name="heart-outline" size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text className="font-poppinsSemiBold text-neutral-900">{likes ? likes.length : 0}</Text>
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={deleteModal}
        onRequestClose={() => setDeleteModal(false)}>
        <View className="flex-1 justify-end bg-black/70">
          <View className="elevation-5 z-10 w-full gap-4 rounded-t-3xl bg-neutral-900 p-6 pb-8">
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

                <View className="mt-2 flex-row items-center gap-2">
                  <Ionicons name="heart-outline" size={24} color="#fff" />
                  <Text className="text-white">{likes ? likes.length : 0}</Text>
                </View>
                <Text className="mt-2 text-white">{content}</Text>
              </View>
            ) : (
              <View>
                <Text className="mb-2 text-white">{content}</Text>
                <View className="flex-row items-center gap-2">
                  <Ionicons name="heart-outline" size={24} color="#fff" />
                  <Text className="text-white">{likes ? likes.length : 0}</Text>
                </View>
              </View>
            )}

            <Text className="font-poppinsSemiBold text-center text-lg text-white">
              ¿Quieres borrar la publicación?
            </Text>

            <View className="mt-2 flex-row gap-3">
              <TouchableOpacity
                className="flex-1 items-center justify-center rounded-xl bg-neutral-700 py-3"
                onPress={() => setDeleteModal(false)}>
                <Text className="font-poppinsSemiBold text-gray-300">Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 items-center justify-center rounded-xl bg-red-600 py-3"
                onPress={handleDeleteConfirm}>
                <Text className="font-poppinsSemiBold text-white">Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
