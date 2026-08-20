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
        console.log(data);
      } catch (error) {
        console.error('❌ Error obteniendo seguidos:', error);
      }
    }

    if (token && !searchQuery.trim()) {
      fetchFriends();
    }
  }, [token, searchQuery]);

  // =========================================================
  // 2. BÚSQUEDA REMOTA CON DEBOUNCE (Con /api/v1 corrigiendo el 404)
  // =========================================================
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

          console.log(data);
        } else {
          console.log('⚠️ Error en la respuesta:', response.status);
        }
      } catch (error) {
        console.error('❌ Error buscando usuarios:', error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, token]);

  // =========================================================
  // 3. SELECCIONAR USUARIO Y GUARDAR BÚSQUEDA RECIENTE
  // =========================================================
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

  // =========================================================
  // RENDER ITEM DE CADA USUARIO
  // =========================================================
  const renderChatItem = ({ item }) => {
    const avatar =
      item.avatar_url ||
      item.photo ||
      'https://res.cloudinary.com/dyteo3qdh/image/upload/v1760837715/usuario_yrdfvf.png';
    const displayName = item.full_name || item.name || item.username;

    return (
      <View className="w-full flex-row items-center justify-between border-b border-slate-800 px-4 py-3 active:bg-slate-800/60">
        <TouchableOpacity
          className="mr-3 flex-1 flex-row items-center"
          onPress={() => handleSelectUser(item)}>
          <Image source={{ uri: avatar }} className="mr-3 h-14 w-14 rounded-full bg-slate-700" />

          <View className="flex-1 justify-center">
            <Text className="text-base font-semibold text-white" numberOfLines={1}>
              {item.username}
            </Text>
            <Text className="mt-0.5 text-xs text-neutral-500" numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('ChatDetail', {
              id: item.conversation_id,
              nombre: displayName,
              avatar: avatar,
              recipientId: item.id,
            })
          }>
          <Ionicons
            name="chatbubble-ellipses"
            size={24}
            color="white"
            className={searchQuery === '' ? '' : 'hidden'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const isSearching = searchQuery.trim() !== '';
  const dataToRender = isSearching ? searchResults : followingList;

  return (
    <View className="w-full flex-1 bg-neutral-900">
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
