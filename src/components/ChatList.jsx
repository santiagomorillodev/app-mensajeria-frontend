import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { useEffect, useState, useMemo } from 'react';

import { useAuth } from '../contexts/TokenContext';

import { useWebSocket } from '../contexts/WebsocketContext';

export default function ChatList({ searchQuery = '' }) {
  const navigation = useNavigation();

  const { token, HOST } = useAuth();

  const { conversations } = useWebSocket();

  const [chats, setChats] = useState([]);

  // ==========================================================
  // CARGA INICIAL REST
  // ==========================================================

  useEffect(() => {
    async function fetchChats() {
      try {
        const response = await fetch(`${HOST}conversation/all`, {
          method: 'GET',

          headers: {
            'Content-Type': 'application/json',

            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error al obtener chats');
        }

        const data = await response.json();

        setChats(data);
      } catch (error) {
        console.error('❌ Error obteniendo chats:', error);
      }
    }

    if (token) {
      fetchChats();
    }
  }, [token]);

  // ==========================================================
  // ACTUALIZACIÓN DESDE WEBSOCKET
  // ==========================================================

  useEffect(() => {
    if (!Array.isArray(conversations)) {
      return;
    }

    setChats(conversations);
  }, [conversations]);

  // ==========================================================
  // FILTRADO
  // ==========================================================

  const filteredChats = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const sortedChats = [...chats].sort((a, b) => {
      const dateA = new Date(a.last_message?.created || 0);

      const dateB = new Date(b.last_message?.created || 0);

      return dateB - dateA;
    });

    if (!query) {
      return sortedChats;
    }

    return sortedChats.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();

      const nameB = (b.name || '').toLowerCase();

      const matchA = nameA.includes(query);

      const matchB = nameB.includes(query);

      if (matchA && !matchB) {
        return -1;
      }

      if (!matchA && matchB) {
        return 1;
      }

      return 0;
    });
  }, [chats, searchQuery]);

  // ==========================================================
  // ITEM
  // ==========================================================

  const renderChatItem = ({ item }) => {
    const lastMessage = item.last_message;

    const lastMessageContent =
      lastMessage?.content || (lastMessage?.image_url ? '📷 Imagen' : 'Sin mensajes');

    let hora = '';

    if (lastMessage?.created) {
      const date = new Date(lastMessage.created);

      hora = date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }

    return (
      <TouchableOpacity
        className="
          flex-row
          items-center
          border-b
          border-slate-800
          px-4
          py-3
        "

        onPress={() =>
          navigation.navigate('ChatDetail', {
            id: item.conversation_id,

            name: item.name,

            avatar: item.photo,

            recipientId: item.recipient_id,

            username: item.username,
          })
        }>
        <Image
          source={{
            uri: item.photo,
          }}

          className="
            mr-3
            h-14
            w-14
            rounded-full
            bg-slate-700
          "
        />

        <View
          className="
            mr-2
            flex-1
          ">
          <Text
            className="
              mb-1
              text-base
              font-semibold
              text-white
            "
            numberOfLines={1}>
            {item.name}
          </Text>

          <Text
            className="
              text-sm
              text-slate-400
            "
            numberOfLines={1}>
            {lastMessageContent}
          </Text>
        </View>

        <View
          className="
            h-11
            items-end
            justify-between
          ">
          <Text
            className={`
              text-xs

              ${item.count_unread_messages > 0 ? 'font-semibold text-blue-400' : 'text-slate-500'}
            `}>
            {hora}
          </Text>

          {item.count_unread_messages > 0 && (
            <View
              className="
                h-5
                min-w-[20px]
                items-center
                justify-center
                rounded-full
                bg-blue-600
                px-1.5
              ">
              <Text
                className="
                  text-xs
                  font-bold
                  text-white
                ">
                {item.count_unread_messages}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View
      className="
        flex-1
        bg-neutral-900
      ">
      <FlatList
        data={filteredChats}

        keyExtractor={(item) => String(item.conversation_id)}

        renderItem={renderChatItem}

        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
