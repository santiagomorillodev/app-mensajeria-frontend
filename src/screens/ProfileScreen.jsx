import React, { useEffect, useState } from 'react';

import {
  Image,
  Text,
  View,
  ImageBackground,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';

import { useAuth } from '../contexts/TokenContext';

import { Ionicons } from '@expo/vector-icons';

import * as ImagePicker from 'expo-image-picker';

import { File } from 'expo-file-system';

export default function ProfileScreen() {
  const { userId, token, HOST } = useAuth();

  const [dataUser, setDataUser] = useState({});
  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updatingImage, setUpdatingImage] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // ============================================================
  // OBTENER DATOS DEL USUARIO Y POSTS
  // ============================================================

  useEffect(() => {
    async function fetchDataUser() {
      try {
        if (!token) return;

        const response = await fetch(`${HOST}me`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error al obtener la información del usuario');
        }

        const data = await response.json();

        setDataUser(data);
      } catch (error) {
        console.error('❌ Error obteniendo usuario:', error);
      }
    }

    async function fetchPosts() {
      if (!userId) return;

      try {
        setLoading(true);

        const response = await fetch(`${HOST}post/${userId}`);

        if (!response.ok) {
          throw new Error('Error al obtener las publicaciones');
        }

        const data = await response.json();

        setPosts(data);
      } catch (error) {
        console.error('❌ Error obteniendo posts:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDataUser();
    fetchPosts();
  }, [token, userId, HOST]);

  const imageToBase64 = async (uri) => {
    try {
      console.log('📂 Leyendo imagen:', uri);

      const file = new File(uri);

      const base64 = await file.base64();

      console.log('✅ Imagen convertida a Base64');

      return base64;
    } catch (error) {
      console.error('❌ Error convirtiendo imagen a Base64:', error);

      throw error;
    }
  };

  const handlePickAndUpload = async (type) => {
    try {
      // ==========================================================
      // 1. PERMISOS
      // ==========================================================

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permisos requeridos', 'Se necesitan permisos para acceder a la galería.');

        return;
      }

      // ==========================================================
      // 2. ABRIR GALERÍA
      // ==========================================================

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],

        allowsEditing: true,

        aspect: type === 'avatar' ? [1, 1] : [16, 9],

        quality: 0.7,
      });

      // ==========================================================
      // 3. CANCELAR
      // ==========================================================

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      // ==========================================================
      // 4. OBTENER IMAGEN
      // ==========================================================

      const asset = result.assets[0];

      console.log('🖼️ Imagen seleccionada:', asset.uri);

      setUpdatingImage(true);

      // ==========================================================
      // 5. CONVERTIR IMAGEN A BASE64
      // ==========================================================

      const base64 = await imageToBase64(asset.uri);

      console.log('📦 Base64 generado. Longitud:', base64.length);

      // ==========================================================
      // 6. CREAR DATA URL
      // ==========================================================

      const mimeType = asset.mimeType || 'image/jpeg';

      const imageBase64 = `data:${mimeType};base64,${base64}`;

      console.log('🧾 Data URL creado');

      // ==========================================================
      // 7. ENDPOINT
      // ==========================================================

      const endpoint = type === 'avatar' ? 'avatar' : 'banner';

      const uploadUrl = `${HOST}${endpoint}`;

      console.log('📤 Enviando imagen a:', uploadUrl);

      // ==========================================================
      // 8. ENVIAR JSON
      // ==========================================================

      const response = await fetch(uploadUrl, {
        method: 'PUT',

        headers: {
          'Content-Type': 'application/json',

          Accept: 'application/json',

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          image_base64: imageBase64,
        }),
      });

      // ==========================================================
      // 9. LEER RESPUESTA
      // ==========================================================

      const responseText = await response.text();

      console.log('📥 Respuesta:', response.status, responseText);

      let data = {};

      try {
        data = JSON.parse(responseText);
      } catch {
        console.log('⚠️ Respuesta no JSON');
      }

      // ==========================================================
      // 10. ERROR HTTP
      // ==========================================================

      if (!response.ok) {
        throw new Error(data.detail || `Error HTTP ${response.status}`);
      }

      // ==========================================================
      // 11. ACTUALIZAR ESTADO
      // ==========================================================

      if (type === 'avatar') {
        setDataUser((prev) => ({
          ...prev,

          avatar_url: data.avatar_url,

          avatar_public_id: data.avatar_public_id,
        }));
      } else {
        setDataUser((prev) => ({
          ...prev,

          banner_url: data.banner_url,

          banner_public_id: data.banner_public_id,
        }));
      }

      // ==========================================================
      // 12. CERRAR MODAL
      // ==========================================================

      setShowModal(false);

      Alert.alert('Éxito', type === 'avatar' ? 'Foto de perfil actualizada' : 'Banner actualizado');
    } catch (error) {
      console.error(`❌ Error actualizando ${type}:`, error);

      Alert.alert('Error', error.message || 'No se pudo subir la imagen.');
    } finally {
      setUpdatingImage(false);
    }
  };

  // ============================================================
  // HEADER DEL PERFIL
  // ============================================================

  const renderProfileHeader = () => (
    <View>
      {/* ======================================================
          MODAL
      ====================================================== */}

      <Modal
        animationType="fade"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}>
        <View className="flex-1 items-center justify-center bg-black/70 p-5">
          <View className="w-full max-w-sm gap-4 rounded-2xl bg-neutral-800 p-6">
            {/* PREVISUALIZACIÓN */}

            <ImageBackground
              source={{
                uri: dataUser.banner_url,
              }}
              resizeMode="cover"
              className="h-44 w-full items-center justify-end overflow-hidden rounded-xl p-4">
              <Image
                source={{
                  uri: dataUser.avatar_url,
                }}
                className="h-24 w-24 rounded-full border-2 border-white bg-slate-700"
              />
            </ImageBackground>

            {/* TEXTO */}

            <Text className="text-center text-sm text-gray-300">
              ¿Quieres cambiar tu foto o tu fondo de perfil?
            </Text>

            {/* CARGANDO */}

            {updatingImage ? (
              <View className="py-4">
                <ActivityIndicator size="large" color="#3b82f6" />

                <Text className="mt-2 text-center text-xs text-gray-400">Subiendo imagen...</Text>
              </View>
            ) : (
              <>
                {/* BOTONES */}

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    className="flex-1 items-center justify-center rounded-xl bg-blue-500 py-3"
                    onPress={() => handlePickAndUpload('avatar')}>
                    <Text className="font-semibold text-white">Foto de perfil</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 items-center justify-center rounded-xl bg-blue-500 py-3"
                    onPress={() => handlePickAndUpload('banner')}>
                    <Text className="font-semibold text-white">Banner</Text>
                  </TouchableOpacity>
                </View>

                {/* CANCELAR */}

                <TouchableOpacity className="items-center py-2" onPress={() => setShowModal(false)}>
                  <Text className="text-sm font-medium text-gray-400">Cancelar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ======================================================
          BANNER
      ====================================================== */}

      <ImageBackground
        source={{
          uri: dataUser.banner_url,
        }}
        resizeMode="cover"
        className="h-48 w-full justify-end overflow-hidden p-4">
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Image
            source={{
              uri: dataUser.avatar_url,
            }}
            className="mr-3 h-32 w-32 rounded-full border-2 border-neutral-900 bg-slate-700"
          />
        </TouchableOpacity>
      </ImageBackground>

      {/* ======================================================
          INFORMACIÓN DEL USUARIO
      ====================================================== */}

      <View className="px-4">
        <Text className="mt-2 text-xl font-semibold text-white">
          {dataUser.name} {dataUser.age}
        </Text>

        {/* SEGUIDORES */}

        <View className="mt-2 flex-row gap-7">
          <View>
            <Text className="font-bold text-white">{dataUser.followers_count || 0}</Text>

            <Text className="text-lg text-gray-400">seguidores</Text>
          </View>

          <View>
            <Text className="font-bold text-white">{dataUser.following_count || 0}</Text>

            <Text className="text-lg text-gray-400">siguiendo</Text>
          </View>
        </View>

        {/* DESCRIPCIÓN */}

        {dataUser.description ? (
          <Text className="mb-5 mt-3 text-lg font-semibold text-white">{dataUser.description}</Text>
        ) : (
          <View className="mb-5 mt-3" />
        )}

        {/* POSTS */}

        <Text className="mb-3 border-b border-gray-400 pb-2 text-xl font-bold text-white">
          Post
        </Text>

        {loading && <ActivityIndicator size="small" color="#9ca3af" className="mt-4" />}
      </View>
    </View>
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <View className="flex-1 bg-neutral-900">
      <FlatList
        data={posts}

        keyExtractor={(item, index) => item.id?.toString() || index.toString()}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={{
          paddingBottom: 40,
        }}

        ListHeaderComponent={renderProfileHeader}

        ListEmptyComponent={
          !loading ? (
            <Text className="mt-4 text-center text-gray-400">No hay publicaciones todavía.</Text>
          ) : null
        }

        renderItem={({ item }) => (
          <View className="mb-10 gap-3">
            {/* USUARIO */}

            <View className="mb-3 flex-row items-center">
              <Image
                source={{
                  uri: dataUser.avatar_url,
                }}
                className="mr-3 h-14 w-14 rounded-full"
              />

              <Text className="text-xl font-bold text-white">{dataUser.name}</Text>
            </View>

            {/* IMAGEN DEL POST */}

            {item.url && (
              <Image
                source={{
                  uri: item.url,
                }}
                className="aspect-square w-full rounded-lg bg-slate-700"
                resizeMode="cover"
              />
            )}

            {/* LIKES */}

            <View className="flex-row items-center gap-2">
              <TouchableOpacity>
                <Ionicons className="ml-3" name="heart-outline" size={24} color="#fff" />
              </TouchableOpacity>

              <Text className="text-white">{item.likes ? item.likes.length : 0}</Text>
            </View>

            {/* CONTENIDO */}

            <Text className="ml-3 text-white">{item.content}</Text>
          </View>
        )}
      />
    </View>
  );
}
