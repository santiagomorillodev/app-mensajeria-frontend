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
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';
import { useNavigation } from '@react-navigation/native';

export default function PublicProfileScreen({ route }) {
  const { id } = route.params;
  const { token, HOST } = useAuth();
  const [publicUser, setPublicUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    async function fetchUser() {
      if (!id) return;
      try {
        setLoading(true);
        const response = await fetch(`${HOST}user/${id}`, {
          headers: {
            'Content-type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error al obtener los datos del usuario');
        }

        const data = await response.json();
        setPublicUser(data);
        console.log(data);
      } catch (error) {
        console.error(`Error: ${error}`);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [id]);

  const handleLike = async (postId) => {
    try {
      const response = await fetch(`${HOST}like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ post_id: postId }),
      });

      if (!response.ok) {
        throw new Error('No se pudo registrar el like');
      }

      setPublicUser((prevUser) => {
        if (!prevUser) return prevUser;
        return {
          ...prevUser,
          posts: prevUser.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  is_liked: !post.is_liked, // 👈 Alterna entre true y false al hacer click
                  likes_count: post.is_liked ? post.likes_count - 1 : post.likes_count + 1,
                }
              : post
          ),
        };
      });
    } catch (e) {
      console.error(`Error al dar like: ${e}`);
    }
  };

  const handleFollow = async () => {
    try {
      const response = await fetch(`${HOST}follow/${publicUser.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al cambiar estado de seguir');
      }
      setPublicUser((prev) => ({
        ...prev,
        is_following: !publicUser.is_following,
      }));
    } catch (e) {
      console.error(`Error: ${e}`);
    }
  };

  const handleConversation = async () => {
    try {
      const response = await fetch(`${HOST}conversation/create/${publicUser.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener la conversacion');
      }

      const data = await response.json();
      navigation.navigate('ChatDetail', {
        id: data.id,
        name: publicUser.name,
        avatar: publicUser.photo,
        recipientId: publicUser.id,
        username: publicUser.username,
      });
    } catch (e) {
      console.error(`Error: ${e}`);
    }
  };

  console.log(publicUser);

  const renderProfileHeader = () => (
    <View>
      <ImageBackground
        source={{ uri: publicUser?.banner }}
        resizeMode="cover"
        className="h-48 w-full justify-end overflow-hidden bg-slate-800 p-4">
        <Image
          source={{ uri: publicUser?.photo }}
          className="mr-3 h-32 w-32 rounded-full border-4 border-neutral-900 bg-slate-700"
        />
      </ImageBackground>

      <View className="px-4">
        <Text className="mt-2 text-xl font-semibold text-white">
          {publicUser?.name} {publicUser?.age ? `, ${publicUser.age}` : ''}
        </Text>

        <View className="mt-3 flex-row gap-7">
          <View className="flex-row items-center gap-1">
            <Text className="font-bold text-white">{publicUser?.likes_given || 0}</Text>
            <Text className="text-base text-gray-400">likes dados</Text>
          </View>
        </View>

        <View className="flex-row gap-8">
          <TouchableOpacity
            className={`${publicUser.is_following === true ? 'my-4 w-40 rounded-2xl bg-neutral-800' : 'my-4 w-40 rounded-2xl bg-blue-500'}`}
            onPress={handleFollow}>
            <Text className="px-5 py-3 text-center text-white">
              {publicUser.is_following === true ? 'dejar de seguir' : 'seguir'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="my-4 w-40 rounded-2xl bg-neutral-800"
            onPress={handleConversation}>
            <Text className="px-5 py-3 text-center text-white">Enviar mensaje</Text>
          </TouchableOpacity>
        </View>

        {publicUser?.description ? (
          <Text className="mb-4 mt-3 text-base text-white">{publicUser.description}</Text>
        ) : (
          <View className="mb-4 mt-3" />
        )}

        <Text className="mb-3 border-b border-gray-700 pb-2 text-xl font-bold text-white">
          Posts
        </Text>

        {loading && <ActivityIndicator size={'small'} color={'#9ca3af'} className="mt-4" />}
      </View>
    </View>
  );

  if (loading && !publicUser) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-900">
        <ActivityIndicator size={'large'} color={'#3b82f6'} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-neutral-900">
      <FlatList
        data={publicUser?.posts || []}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={renderProfileHeader}
        ListEmptyComponent={
          !loading ? (
            <Text className="mt-4 text-center text-gray-400">No hay publicaciones todavía.</Text>
          ) : null
        }
        renderItem={({ item }) => {
          const isLiked = item.is_liked === true;

          console.log(`\n\n\n${item.is_liked}\n\n\n`);
          return (
            <View className="mb-8 gap-3 px-4">
              <View className="flex-row items-center">
                <Image
                  source={{ uri: publicUser?.photo }}
                  className="mr-3 h-10 w-10 rounded-full bg-slate-700"
                />
                <Text className="text-base font-bold text-white">{publicUser?.name}</Text>
              </View>

              {item.image_url && (
                <Image
                  source={{ uri: item.image_url }}
                  className="aspect-square w-full rounded-lg bg-slate-800"
                  resizeMode="cover"
                />
              )}

              <View className="flex-row items-center gap-2">
                <TouchableOpacity onPress={() => handleLike(item.id)}>
                  <Ionicons
                    name={isLiked ? 'heart' : 'heart-outline'}
                    size={24}
                    color={isLiked ? '#ef4444' : '#fff'}
                  />
                </TouchableOpacity>
                <Text className="font-bold text-white">{item.likes_count}</Text>
              </View>

              {item.content && <Text className="text-base text-white">{item.content}</Text>}
            </View>
          );
        }}
      />
    </View>
  );
}
