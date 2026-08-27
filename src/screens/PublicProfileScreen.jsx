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
import { LinearGradient } from 'expo-linear-gradient';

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
      } catch (error) {
        console.error(`Error: ${error}`);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [id, HOST, token]);

  function capitalizeFirstLetter(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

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
                  is_liked: !post.is_liked,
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

  const renderProfileHeader = () => (
    <View className="flex-1">
      <ImageBackground
        source={{ uri: publicUser?.photo }}
        resizeMode="cover"
        className="h-96 w-full justify-end overflow-hidden p-4">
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

      <View className="-mt-8 rounded-t-[40px] bg-slate-200 px-4 pt-6">
        <Text className="font-poppinsSemiBold mt-2 text-xl text-neutral-800">
          {capitalizeFirstLetter(publicUser?.name)} {publicUser?.age ? `, ${publicUser.age}` : ''}
        </Text>

        <View className="mt-2 flex-row gap-7">
          <View className="flex-row items-center gap-1">
            <Text className="font-bold text-neutral-800">{publicUser?.likes_given || 0}</Text>
            <Text className="text-base text-gray-400">likes dados</Text>
          </View>
        </View>

        <View className="my-3 flex-row gap-4">
          <TouchableOpacity
            className={`${publicUser?.is_following === true ? 'flex-1 items-center rounded-3xl bg-neutral-800 py-3' : 'flex-1 items-center rounded-3xl bg-blue-500 py-3'}`}
            onPress={handleFollow}>
            <Text className="font-poppinsSemiBold text-white">
              {publicUser?.is_following === true ? 'Dejar de seguir' : 'Seguir'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 items-center rounded-3xl bg-neutral-800 py-3"
            onPress={handleConversation}>
            <Text className="font-poppinsSemiBold text-white">Enviar mensaje</Text>
          </TouchableOpacity>
        </View>

        {publicUser?.description ? (
          <Text className="font-poppinsSemiBold mb-5 mt-3 text-lg text-neutral-800">
            {publicUser.description}
          </Text>
        ) : (
          <View className="mb-5 mt-3" />
        )}

        <View className="mb-3 flex-row items-center justify-between border-b border-gray-400 pb-2">
          <Text className="text-xl font-bold text-neutral-800">Post</Text>
        </View>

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
    <View className="flex-1 bg-slate-200">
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

          return (
            <View className="mb-6 px-4">
              <View className="elevation-lg rounded-3xl bg-white p-4 shadow shadow-black/70">
                <View className="mb-3 flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Image
                      source={{ uri: publicUser?.photo }}
                      className="mr-3 h-12 w-12 rounded-full bg-slate-300"
                    />
                    <Text className="text-lg font-bold text-neutral-900">
                      {capitalizeFirstLetter(publicUser?.name)}
                    </Text>
                  </View>
                </View>

                {item.content && (
                  <Text className="font-poppinsSemiBold mb-3 text-neutral-800">{item.content}</Text>
                )}

                {item.image_url && (
                  <Image
                    source={{ uri: item.image_url }}
                    className="aspect-square w-full rounded-2xl bg-slate-300"
                    resizeMode="cover"
                  />
                )}

                <View className="mt-3 flex-row items-center gap-2">
                  <TouchableOpacity onPress={() => handleLike(item.id)}>
                    <Ionicons
                      name={isLiked ? 'heart' : 'heart-outline'}
                      size={24}
                      color={isLiked ? '#ef4444' : '#1f2937'}
                    />
                  </TouchableOpacity>
                  <Text className="font-poppinsSemiBold text-neutral-900">{item.likes_count}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}
