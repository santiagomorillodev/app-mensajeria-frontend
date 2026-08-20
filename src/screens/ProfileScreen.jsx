import React, { useEffect, useState } from 'react';
import {
  Image,
  Text,
  View,
  ImageBackground,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../contexts/TokenContext';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const { userId, token, HOST } = useAuth();
  const [dataUser, setDataUser] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDataUser(params) {
      try {
        if (!token) return;
        const response = await fetch(`${HOST}me`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Error al obtener la informacion del usuario`);
        }

        const data = await response.json();
        setDataUser(data);
      } catch (error) {
        console.error(`Error: ${error}`);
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
        console.error(`Error: ${error}`);
      } finally {
        setLoading(false);
      }
    }

    fetchDataUser();
    fetchPosts();
  }, []);

  const renderProfileHeader = () => (
    <View>
      <ImageBackground
        source={{ uri: dataUser.banner_url }}
        resizeMode="cover"
        className="h-48 w-full justify-end overflow-hidden p-4">
        <Image
          source={{ uri: dataUser.avatar_url }}
          className="mr-3 h-32 w-32 rounded-full bg-slate-700"
        />
      </ImageBackground>

      <View className="px-4">
        <Text className="mt-2 text-xl font-semibold text-white">
          {dataUser.name} {dataUser.age}
        </Text>

        <View className="mt-2 flex-row gap-7">
          <View>
            <Text className="font-bold text-white">{dataUser.followers_count}</Text>
            <Text className="text-lg text-gray-400">seguidores</Text>
          </View>
          <View>
            <Text className="font-bold text-white">{dataUser.following_count}</Text>
            <Text className="text-lg text-gray-400">siguiendo</Text>
          </View>
        </View>

        {dataUser.description ? (
          <Text className="mb-5 mt-3 text-lg font-semibold text-white">{dataUser.description}</Text>
        ) : (
          <View className="mb-5 mt-3" />
        )}

        <Text className="mb-3 border-b border-gray-400 pb-2 text-xl font-bold text-white">
          Post
        </Text>

        {/* Indicador de carga justo debajo del título "Post" */}
        {loading && <ActivityIndicator size={'small'} color={'#9ca3af'} className="mt-4" />}
      </View>
    </View>
  );

  console.log(dataUser.description);

  return (
    <View className="flex-1 bg-neutral-900">
      {/* El FlatList ahora es el contenedor principal desplazable */}
      <FlatList
        data={posts}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }} // Da espacio al final para poder hacer scroll completo

        /* 👇 AQUÍ INSERTAMOS TODO EL PERFIL 👇 */
        ListHeaderComponent={renderProfileHeader}

        ListEmptyComponent={
          !loading ? (
            <Text className="mt-4 text-center text-gray-400">No hay publicaciones todavía.</Text>
          ) : null
        }

        renderItem={({ item }) => (
          <View className=" mb-10 gap-3">
            <View className="mb-3 flex-row items-center">
              <Image
                source={{ uri: dataUser.avatar_url }}
                className="mr-3 h-14 w-14 rounded-full"
              />
              <Text className=" text-xl font-bold text-white">{dataUser.name}</Text>
            </View>
            {item.url && (
              <Image
                source={{ uri: item.url }}
                className="aspect-square w-full rounded-lg bg-slate-700"
                resizeMode="cover"
              />
            )}
            <View className="flex-row items-center gap-2 text-lg font-bold">
              <TouchableOpacity>
                <Ionicons className="ml-3" name="heart-outline" size={24} color="#fff" />
              </TouchableOpacity>
              <Text className="text-white">{item.likes.length}</Text>
            </View>
            <Text className="ml-3 text-white">{item.content}</Text>
          </View>
        )}
      />
    </View>
  );
}
