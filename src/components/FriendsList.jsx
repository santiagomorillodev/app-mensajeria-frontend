import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';

export default function FriendsList({ searchQuery = '' }) {
  const { token, HOST } = useAuth();
  const [followingList, setFollowingList] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    async function fetchFriends() {
      try {
        const response = await fetch(`${HOST}following`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error al obtener los seguidos');
        }

        const data = await response.json();
        setFollowingList(data);
      } catch (error) {
        console.error('❌ Error obteniendo seguidos:', error);
      }
    }

    if (token && !searchQuery.trim()) {
      fetchFriends();
    }
  }, [token, searchQuery]);

  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`${HOST}search/users?q=${encodeURIComponent(query)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setSearchResults(data);
        } else {
        }
      } catch (error) {
        console.error('❌ Error buscando usuarios:', error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, token]);

  const handleSelectUser = async (item) => {
    if (searchQuery.trim()) {
      fetch(`${HOST}search/recent/${item.id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch((err) => console.error('Error guardando reciente:', err));
    }

    navigation.navigate('PublicProfile', {
      id: item.id,
      userName: `@${item.username}`,
    });
  };

  const renderChatItem = ({ item }) => {
    const avatar =
      item.avatar_url ||
      item.photo ||
      'https://res.cloudinary.com/dyteo3qdh/image/upload/v1760837715/usuario_yrdfvf.png';
    const displayName = item.full_name || item.name || item.username;

    return (
      <View
        className="mb-3 w-[95%] max-w-[95%] flex-row items-center justify-between rounded-3xl bg-white px-4 py-4 active:bg-slate-800/60"
        style={{
          elevation: 6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
        }}>
        <TouchableOpacity
          className=" mr-3 flex-1 flex-row items-center "
          onPress={() => handleSelectUser(item)}>
          <Image source={{ uri: avatar }} className="mr-3 h-14 w-14 rounded-full bg-slate-700" />

          <View className="flex-1 justify-center">
            <Text className="font-poppinsSemiBold text-base text-neutral-900" numberOfLines={1}>
              {item.username}
            </Text>
            <Text className="font-poppins mt-0.5 text-xs text-slate-700" numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('ChatDetail', {
              id: item.conversation_id,
              name: displayName,
              username: item.username,
              avatar: avatar,
              recipientId: item.id,
            })
          }>
          <Ionicons
            name="chatbubble-ellipses"
            size={24}
            color="#111"
            className={searchQuery === '' ? '' : 'hidden'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const isSearching = searchQuery.trim() !== '';
  const dataToRender = isSearching ? searchResults : followingList;

  return (
    <View className="w-full flex-1 gap-4">
      {loading ? (
        <View className="mt-6 items-center justify-center">
          <ActivityIndicator size="small" color="#60a5fa" />
        </View>
      ) : (
        <FlatList
          data={dataToRender}
          keyExtractor={(item) =>
            item.conversation_id ? `conv-${item.conversation_id}` : `user-${item.id}`
          }
          renderItem={renderChatItem}
          className="w-full"
          contentContainerStyle={{ alignItems: 'center' }}
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            isSearching ? (
              <Text className="mt-6 text-center text-neutral-500">No se encontraron usuarios</Text>
            ) : null
          }
        />
      )}
    </View>
  );
}
