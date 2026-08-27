import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';

export default function CreatePostScreen() {
  const { token, HOST } = useAuth();
  const [content, setContent] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso requerido', 'Necesitamos permiso para acceder a tu galería.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      setImageUri(asset.uri);
    } catch (error) {
      console.error('❌ Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  const removeImage = () => {
    setImageUri(null);
  };
  const imageToBase64 = async (uri) => {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  };

  const createPost = async () => {
    try {
      if (!token) {
        Alert.alert('Sesión expirada', 'Debes iniciar sesión nuevamente.');
        return;
      }
      if (!content.trim() && !imageUri) {
        Alert.alert('Post vacío', 'Escribe algo o selecciona una imagen.');
        return;
      }

      setLoading(true);
      let imageBase64 = null;
      if (imageUri) {
        imageBase64 = await imageToBase64(imageUri);
      }
      const body = {
        content: content.trim() ? content.trim() : null,
        image_base64: imageBase64 ? `data:image/jpeg;base64,${imageBase64}` : null,
      };

      const response = await fetch(`${HOST}post/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const responseText = await response.text();
      let data = {};
      try {
        data = JSON.parse(responseText);
      } catch {}
      if (!response.ok) {
        let errorMessage = data?.detail || `Error HTTP ${response.status}`;
        if (Array.isArray(data?.detail)) {
          errorMessage = data.detail
            .map((error) => {
              if (typeof error === 'string') {
                return error;
              }

              return error.msg || 'Error de validación';
            })
            .join('\n');
        }
        throw new Error(errorMessage);
      }
      setContent('');
      setImageUri(null);

      Alert.alert('Éxito', 'Tu publicación fue creada correctamente.');
    } catch (error) {
      console.error('❌ Error creando post:', error);

      Alert.alert('Error', error?.message || 'No se pudo crear la publicación.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-neutral-900"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 40,
        }}>
        <View className="mb-6">
          <Text className=" font-poppinsSemiBold text-2xl text-white "> Crear publicación </Text>{' '}
          <Text className="mt-1 text-sm text-gray-400 ">Comparte algo con tus seguidores.</Text>
        </View>

        <View>
          <TextInput
            value={content}

            onChangeText={setContent}

            placeholder="¿Qué estás pensando?"

            placeholderTextColor="#9ca3af"

            multiline={true}

            textAlignVertical="top"

            editable={!loading}

            className="
              min-h-36
              rounded-2xl
              bg-neutral-800
              p-4
              text-base
              text-white
            "
          />
        </View>

        {imageUri && (
          <View className="mt-5">
            <View
              className="
                relative
                overflow-hidden
                rounded-2xl
              ">
              <Image
                source={{
                  uri: imageUri,
                }}

                className="
                  h-80
                  w-full
                  bg-neutral-800
                "

                resizeMode="cover"
              />

              <TouchableOpacity
                onPress={removeImage}

                disabled={loading}

                className="
                  absolute
                  right-3
                  top-3
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  bg-black/70
                ">
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity
          onPress={pickImage}

          disabled={loading}

          className="
            mt-5
            flex-row
            items-center
            justify-center
            rounded-2xl
            bg-neutral-800
            py-4
          ">
          <Ionicons
            name={imageUri ? 'images-outline' : 'image-outline'}

            size={24}

            color="white"
          />

          <Text
            className="
              ml-3
              font-semibold
              text-white
            ">
            {imageUri ? 'Cambiar imagen' : 'Seleccionar imagen'}
          </Text>
        </TouchableOpacity>

        <View className="mt-4">
          <Text
            className="
              text-xs
              text-gray-500
            ">
            Puedes publicar solamente texto, solamente una imagen o ambas cosas.
          </Text>
        </View>

        <TouchableOpacity
          onPress={createPost}

          disabled={loading}

          className="
            mt-6
            min-h-14
            items-center
            justify-center
            rounded-2xl
            bg-blue-500
          ">
          {loading ? (
            <View
              className="
                flex-row
                items-center
              ">
              <ActivityIndicator size="small" color="#ffffff" />

              <Text
                className="
                  font-poppinsSemiBold
                  ml-3
                  text-white
                ">
                Publicando...
              </Text>
            </View>
          ) : (
            <View
              className="
                flex-row
                items-center
              ">
              <Ionicons name="send" size={20} color="white" />

              <Text
                className="
                  font-poppinsSemiBold
                  ml-2
                  text-white
                ">
                Publicar
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
