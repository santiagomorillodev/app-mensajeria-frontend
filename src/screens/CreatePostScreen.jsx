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
  // ============================================================
  // AUTH
  // ============================================================

  /*
    Obtenemos:

    token
      -> JWT del usuario autenticado.

    HOST
      -> URL base de nuestra API.

    Ejemplo:

    HOST =
    http://10.0.2.2:8000/api/v1/

    Entonces:

    ${HOST}post/create

    produce:

    http://10.0.2.2:8000/api/v1/post/create
  */

  const { token, HOST } = useAuth();

  // ============================================================
  // ESTADOS
  // ============================================================

  /*
    Texto escrito por el usuario.
  */

  const [content, setContent] = useState('');

  /*
    URI local de la imagen seleccionada.

    Ejemplo:

    file:///data/user/0/.../imagen.jpeg
  */

  const [imageUri, setImageUri] = useState(null);

  /*
    Indica si estamos enviando el post.
  */

  const [loading, setLoading] = useState(false);

  // ============================================================
  // SELECCIONAR IMAGEN
  // ============================================================

  const pickImage = async () => {
    try {
      // --------------------------------------------------------
      // 1. PEDIR PERMISO PARA LA GALERÍA
      // --------------------------------------------------------

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permiso requerido', 'Necesitamos permiso para acceder a tu galería.');

        return;
      }

      // --------------------------------------------------------
      // 2. ABRIR GALERÍA
      // --------------------------------------------------------

      const result = await ImagePicker.launchImageLibraryAsync({
        /*
            Usamos solamente imágenes.

            Esto evita seleccionar videos.
          */

        mediaTypes: ['images'],

        /*
            Permite recortar la imagen.
          */

        allowsEditing: true,

        /*
            Relación cuadrada para el post.

            Si quieres mantener la proporción original,
            puedes eliminar esta propiedad.
          */

        aspect: [1, 1],

        /*
            Calidad de la imagen.

            0.8 = buena calidad sin generar archivos
            excesivamente grandes.
          */

        quality: 0.8,
      });

      // --------------------------------------------------------
      // 3. USUARIO CANCELÓ
      // --------------------------------------------------------

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      // --------------------------------------------------------
      // 4. OBTENER ASSET
      // --------------------------------------------------------

      const asset = result.assets[0];

      console.log('🖼️ Imagen seleccionada:', asset.uri);

      // --------------------------------------------------------
      // 5. GUARDAR URI
      // --------------------------------------------------------

      setImageUri(asset.uri);
    } catch (error) {
      console.error('❌ Error seleccionando imagen:', error);

      Alert.alert('Error', 'No se pudo seleccionar la imagen.');
    }
  };

  // ============================================================
  // ELIMINAR IMAGEN SELECCIONADA
  // ============================================================

  const removeImage = () => {
    setImageUri(null);
  };

  // ============================================================
  // CONVERTIR IMAGEN A BASE64
  // ============================================================

  const imageToBase64 = async (uri) => {
    console.log('📂 Leyendo imagen:', uri);

    /*
      Leemos el archivo local creado por ImagePicker.

      El resultado será únicamente el Base64.

      Ejemplo:

      /9j/4AAQSkZJRgABAQAAAQABAAD...
    */

    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log('✅ Imagen convertida a Base64');

    console.log('📦 Base64 generado. Longitud:', base64.length);

    return base64;
  };

  // ============================================================
  // CREAR POST
  // ============================================================

  const createPost = async () => {
    try {
      // --------------------------------------------------------
      // 1. VALIDAR TOKEN
      // --------------------------------------------------------

      if (!token) {
        Alert.alert('Sesión expirada', 'Debes iniciar sesión nuevamente.');

        return;
      }

      // --------------------------------------------------------
      // 2. VALIDAR CONTENIDO
      // --------------------------------------------------------

      /*
        Permitimos:

        TEXTO
        IMAGEN
        TEXTO + IMAGEN

        Pero no permitimos:

        POST completamente vacío.
      */

      if (!content.trim() && !imageUri) {
        Alert.alert('Post vacío', 'Escribe algo o selecciona una imagen.');

        return;
      }

      // --------------------------------------------------------
      // 3. ACTIVAR LOADING
      // --------------------------------------------------------

      setLoading(true);

      // --------------------------------------------------------
      // 4. CONVERTIR IMAGEN A BASE64
      // --------------------------------------------------------

      let imageBase64 = null;

      if (imageUri) {
        imageBase64 = await imageToBase64(imageUri);
      }

      // --------------------------------------------------------
      // 5. CREAR DATA
      // --------------------------------------------------------

      /*
        Nuestro backend espera:

        {
          "content": "...",
          "image_base64": "data:image/jpeg;base64,..."
        }

        Si no hay imagen:

        image_base64 = null
      */

      const body = {
        content: content.trim() ? content.trim() : null,

        image_base64: imageBase64 ? `data:image/jpeg;base64,${imageBase64}` : null,
      };

      console.log('🧾 JSON preparado');

      console.log('📤 Enviando post a:', `${HOST}post/create`);

      // --------------------------------------------------------
      // 6. ENVIAR REQUEST
      // --------------------------------------------------------

      const response = await fetch(`${HOST}post/create`, {
        method: 'POST',

        headers: {
          /*
                Ahora NO utilizamos FormData.

                Estamos enviando JSON.
              */

          'Content-Type': 'application/json',

          Accept: 'application/json',

          /*
                JWT del usuario.

                FastAPI lo recibe mediante:

                authorization: str = Header(None)
              */

          Authorization: `Bearer ${token}`,
        },

        /*
              Convertimos el objeto JavaScript
              en JSON.
            */

        body: JSON.stringify(body),
      });

      // --------------------------------------------------------
      // 7. LEER RESPUESTA
      // --------------------------------------------------------

      const responseText = await response.text();

      console.log('📥 Respuesta:', response.status, responseText);

      // --------------------------------------------------------
      // 8. INTENTAR CONVERTIR RESPUESTA A JSON
      // --------------------------------------------------------

      let data = {};

      try {
        data = JSON.parse(responseText);
      } catch {
        console.log('⚠️ La respuesta del servidor no era JSON');
      }

      // --------------------------------------------------------
      // 9. COMPROBAR ERROR HTTP
      // --------------------------------------------------------

      if (!response.ok) {
        /*
          FastAPI normalmente devuelve:

          {
            "detail": "mensaje"
          }

          Por eso intentamos obtener data.detail.
        */

        let errorMessage = data?.detail || `Error HTTP ${response.status}`;

        /*
          Si detail es un array de errores
          de validación de Pydantic, lo convertimos
          a texto legible.
        */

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

      // --------------------------------------------------------
      // 10. POST CREADO
      // --------------------------------------------------------

      console.log('✅ Post creado correctamente:', data);

      // --------------------------------------------------------
      // 11. LIMPIAR FORMULARIO
      // --------------------------------------------------------

      setContent('');

      setImageUri(null);

      // --------------------------------------------------------
      // 12. MENSAJE DE ÉXITO
      // --------------------------------------------------------

      Alert.alert('Éxito', 'Tu publicación fue creada correctamente.');
    } catch (error) {
      console.error('❌ Error creando post:', error);

      Alert.alert('Error', error?.message || 'No se pudo crear la publicación.');
    } finally {
      // --------------------------------------------------------
      // 13. DESACTIVAR LOADING
      // --------------------------------------------------------

      setLoading(false);
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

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
        {/* ====================================================
            HEADER
        ===================================================== */}

        <View className="mb-6">
          <Text
            className="
              text-2xl
              font-bold
              text-white
            ">
            Crear publicación
          </Text>

          <Text
            className="
              mt-1
              text-sm
              text-gray-400
            ">
            Comparte algo con tus seguidores.
          </Text>
        </View>

        {/* ====================================================
            CAMPO DE TEXTO
        ===================================================== */}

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

        {/* ====================================================
            PREVISUALIZACIÓN DE IMAGEN
        ===================================================== */}

        {imageUri && (
          <View className="mt-5">
            {/* -----------------------------------------------
                IMAGEN
            ------------------------------------------------ */}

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

              {/* ---------------------------------------------
                  BOTÓN ELIMINAR
              ---------------------------------------------- */}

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

        {/* ====================================================
            BOTÓN SELECCIONAR IMAGEN
        ===================================================== */}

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

        {/* ====================================================
            INFORMACIÓN
        ===================================================== */}

        <View className="mt-4">
          <Text
            className="
              text-xs
              text-gray-500
            ">
            Puedes publicar solamente texto, solamente una imagen o ambas cosas.
          </Text>
        </View>

        {/* ====================================================
            BOTÓN PUBLICAR
        ===================================================== */}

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
                  ml-3
                  font-bold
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
                  ml-2
                  font-bold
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
