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
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { useAuth } from '../contexts/TokenContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import Post from '../components/Post';
import ModalConfirmation from '../Modal/ModalConfirmation';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen() {
  const { userId, token, HOST } = useAuth();
  const [dataUser, setDataUser] = useState({});
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingImage, setUpdatingImage] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [creatingPost, setCreatingPost] = useState(false);
  const [visibility, setVisibility] = useState(false);
  const [message, setMessage] = useState('');

  const triggerSuccessModal = (msg) => {
    setMessage(msg);
    setVisibility(true);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchDataUser = async () => {
      try {
        if (!token) return;
        const response = await fetch(`${HOST}me`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) throw new Error('Error al obtener la información del usuario');
        const data = await response.json();
        if (isMounted) setDataUser(data);
      } catch (error) {
        console.error('❌ Error obteniendo usuario:', error);
      }
    };

    const fetchPosts = async () => {
      if (!userId) return;
      try {
        if (isMounted) setLoading(true);
        const response = await fetch(`${HOST}post/${userId}`);
        if (!response.ok) {
          if (response.status === 404) {
            if (isMounted) setPosts([]);
            return;
          }
          throw new Error('Error al obtener las publicaciones');
        }
        const data = await response.json();
        if (isMounted) setPosts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('❌ Error obteniendo posts:', error);
        if (isMounted) setPosts([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDataUser();
    fetchPosts();

    return () => {
      isMounted = false;
    };
  }, [HOST, token, userId]);

  const imageToBase64 = async (uri) => {
    try {
      const file = new File(uri);
      const base64 = await file.base64();
      return base64;
    } catch (error) {
      console.error('❌ Error convirtiendo imagen a Base64:', error);
      throw error;
    }
  };

  const handlePickAndUpload = async (type) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permisos requeridos', 'Se necesitan permisos para acceder a la galería.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: type === 'avatar' ? [1, 1] : [16, 9],
        quality: 0.7,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const asset = result.assets[0];
      setUpdatingImage(true);

      const base64 = await imageToBase64(asset.uri);
      const mimeType = asset.mimeType || 'image/jpeg';
      const imageBase64 = `data:${mimeType};base64,${base64}`;

      const endpoint = type === 'avatar' ? 'avatar' : 'banner';
      const response = await fetch(`${HOST}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ image_base64: imageBase64 }),
      });

      const responseText = await response.text();
      let data = {};
      try {
        data = JSON.parse(responseText);
      } catch {}

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string' ? data.detail : `Error HTTP ${response.status}`
        );
      }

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

      setShowModal(false);
      triggerSuccessModal(type === 'avatar' ? 'Foto de perfil actualizada' : 'Banner actualizado');
    } catch (error) {
      console.error(`❌ Error actualizando ${type}:`, error);
      Alert.alert('Error', error.message || 'No se pudo subir la imagen.');
    } finally {
      setUpdatingImage(false);
    }
  };

  const handlePickPostImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permisos requeridos', 'Se necesitan permisos para acceder a la galería.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;
      setPostImage(result.assets[0]);
    } catch (error) {
      console.error('❌ Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const handleCreatePost = async () => {
    try {
      const cleanContent = postContent.trim();
      if (!cleanContent && !postImage) {
        Alert.alert('Post vacío', 'Escribe algo o selecciona una imagen.');
        return;
      }

      setCreatingPost(true);
      let imageBase64 = null;

      if (postImage) {
        const base64 = await imageToBase64(postImage.uri);
        const mimeType = postImage.mimeType || 'image/jpeg';
        imageBase64 = `data:${mimeType};base64,${base64}`;
      }

      const response = await fetch(`${HOST}post/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: cleanContent, image_base64: imageBase64 }),
      });

      const responseText = await response.text();
      let data = {};
      try {
        data = JSON.parse(responseText);
      } catch {}

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string' ? data.detail : `Error HTTP ${response.status}`
        );
      }

      if (data) {
        setPosts((prevPosts) => [data, ...prevPosts]);
      }

      setPostContent('');
      setPostImage(null);
      setShowCreatePostModal(false);
      triggerSuccessModal('Post publicado correctamente');
    } catch (error) {
      console.error('❌ Error creando post:', error);
      Alert.alert('Error', error.message || 'No se pudo crear el post.');
    } finally {
      setCreatingPost(false);
    }
  };

  const handleDelete = async (idPost) => {
    if (!idPost) return;
    try {
      const response = await fetch(`${HOST}post/delete/${idPost}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Error al eliminar la publicación');

      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== idPost));
      triggerSuccessModal('Publicación eliminada correctamente');
    } catch (e) {
      console.error(`Error: ${e}`);
      Alert.alert('Error', 'No se pudo eliminar la publicación.');
    }
  };

  return (
    <View className="flex-1 bg-slate-200">
      <FlatList
        data={posts}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <ProfileHeader
            dataUser={dataUser}
            loading={loading}
            showModal={showModal}
            setShowModal={setShowModal}
            setShowCreatePostModal={setShowCreatePostModal}
            updatingImage={updatingImage}
            handlePickAndUpload={handlePickAndUpload}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <Text className="mt-4 text-center text-gray-400">No hay publicaciones todavía.</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <Post
            id={item.id}
            avatar_url={dataUser.avatar_url}
            name={dataUser.name}
            postUrl={item.url}
            likes={item.likes}
            content={item.content}
            onDelete={handleDelete}
          />
        )}
      />

      <Modal
        animationType="slide"
        transparent={true}
        statusBarTranslucent={true}
        visible={showCreatePostModal}
        onRequestClose={() => {
          if (!creatingPost) setShowCreatePostModal(false);
        }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          enabled={true}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <View className="rounded-t-3xl bg-neutral-800 p-5">
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="font-poppinsSemiBold text-xl text-white">Crear publicación</Text>
              <TouchableOpacity
                disabled={creatingPost}
                onPress={() => setShowCreatePostModal(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <TextInput
              value={postContent}
              onChangeText={setPostContent}
              placeholder="¿Qué estás pensando?"
              placeholderTextColor="#9ca3af"
              multiline={true}
              textAlignVertical="top"
              className="mb-4 min-h-32 rounded-xl bg-neutral-700 p-4 text-base text-white"
              editable={!creatingPost}
            />

            {postImage && (
              <View className="mb-4">
                <View className="relative">
                  <Image
                    source={{ uri: postImage.uri }}
                    className="h-60 w-full rounded-xl"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    className="absolute right-2 top-2 h-9 w-9 items-center justify-center rounded-full bg-black/70"
                    onPress={() => setPostImage(null)}
                    disabled={creatingPost}>
                    <Ionicons name="close" size={22} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 flex-row items-center justify-center rounded-xl bg-neutral-700 py-3"
                onPress={handlePickPostImage}
                disabled={creatingPost}>
                <Ionicons name="image-outline" size={22} color="#fff" />
                <Text className="ml-2 font-semibold text-white">Imagen</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 items-center justify-center rounded-xl bg-blue-500 py-3"
                onPress={handleCreatePost}
                disabled={creatingPost}>
                {creatingPost ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="font-poppinsSemiBold text-white">Publicar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <ModalConfirmation visibility={visibility} setVisibility={setVisibility} message={message} />
    </View>
  );
}

function ProfileHeader({
  dataUser,
  loading,
  showModal,
  setShowModal,
  setShowCreatePostModal,
  updatingImage,
  handlePickAndUpload,
}) {
  return (
    <View className="w-full overflow-hidden bg-slate-200">
      <Modal
        animationType="fade"
        transparent={true}
        statusBarTranslucent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}>
        <View className="flex-1 items-center justify-center bg-black/70 p-5">
          <View className="w-full max-w-sm gap-4 rounded-2xl bg-neutral-800 p-6">
            <ImageBackground
              source={{ uri: dataUser.avatar_url }}
              resizeMode="cover"
              className="h-44 w-full items-center justify-end overflow-hidden rounded-xl p-4"></ImageBackground>

            <Text className="text-center text-sm text-gray-300">
              ¿Quieres cambiar tu foto o tu fondo de perfil?
            </Text>

            {updatingImage ? (
              <View className="py-4">
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text className="mt-2 text-center text-xs text-gray-400">Subiendo imagen...</Text>
              </View>
            ) : (
              <>
                <View className="w-full flex-row justify-center gap-3">
                  <TouchableOpacity
                    className="flex-1 items-center justify-center rounded-xl bg-blue-500 py-3"
                    onPress={() => handlePickAndUpload('avatar')}>
                    <Text className="font-semibold text-white">Foto de perfil</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity className="items-center py-2" onPress={() => setShowModal(false)}>
                  <Text className="text-sm font-medium text-gray-400">Cancelar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <TouchableOpacity onPress={() => setShowModal(true)}>
        <ImageBackground
          source={{ uri: dataUser.avatar_url }}
          resizeMode="cover"
          className="h-96 w-full justify-end p-4">
          <LinearGradient
            colors={['rgba(0,0,0,0.7)', 'transparent']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 120,
            }}
          />
        </ImageBackground>
      </TouchableOpacity>

      <View className="-mt-8 rounded-t-[40px] bg-slate-200 px-4 pt-6 shadow-2xl">
        <Text className="font-poppinsSemiBold mt-2 text-xl text-neutral-800">
          {dataUser.name} {dataUser.age}
        </Text>

        <View className="mt-2 flex-row gap-7">
          <View className="">
            <Text className="font-poppinsSemiBold text-neutral-800">
              {dataUser.followers_count || 0}
            </Text>
            <Text className="font-roboto text-lg text-gray-400">seguidores</Text>
          </View>

          <View className="">
            <Text className="font-poppinsSemiBold text-neutral-800">
              {dataUser.following_count || 0}
            </Text>
            <Text className="font-roboto text-lg text-gray-400">siguiendo</Text>
          </View>
        </View>

        {dataUser.description ? (
          <Text className="mb-5 mt-3 text-lg font-semibold text-neutral-800">
            {dataUser.description}
          </Text>
        ) : (
          <View className="mb-5 mt-3" />
        )}

        <View className="mb-4 flex w-full flex-row justify-between px-5">
          <TouchableOpacity
            className="elevation-lg w-2/5 items-center rounded-3xl bg-neutral-800 px-4 py-2 shadow shadow-black/70"
            onPress={() => setShowModal(true)}>
            <Text className="text-lg font-semibold text-blue-200">cambiar foto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="elevation-lg w-2/5 items-center rounded-3xl bg-blue-200 px-4 py-2 shadow shadow-black/70"
            onPress={() => setShowCreatePostModal(true)}>
            <Text className="text-lg font-semibold">Publicar</Text>
          </TouchableOpacity>
        </View>

        <View className="mb-3 flex-row items-center justify-between border-b border-gray-400 pb-2">
          <Text className="font-poppinsSemiBold text-xl text-neutral-800">Post</Text>
        </View>

        {loading && <ActivityIndicator size="small" color="#9ca3af" className="mt-4" />}
      </View>
    </View>
  );
}
