import { FlatList, Image, Text, TouchableOpacity, View, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/TokenContext';
import { useWebSocket } from '../contexts/WebsocketContext';

export default function ChatList({ searchQuery = '' }) {
  const navigation = useNavigation();
  const { token, HOST } = useAuth();
  const { conversations } = useWebSocket();
  const [chats, setChats] = useState([]);

  // NUEVO ESTADO: Arreglo de destinatarios seleccionados
  const [selectedRecipientIds, setSelectedRecipientIds] = useState([]);

  // ==========================================================
  // CARGA INICIAL REST & WEBSOCKET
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
        if (!response.ok) throw new Error('Error al obtener chats');
        const data = await response.json();
        setChats(data);
      } catch (error) {
        console.error('❌ Error obteniendo chats:', error);
      }
    }
    if (token) fetchChats();
  }, [token]);

  useEffect(() => {
    if (!Array.isArray(conversations)) return;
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

    if (!query) return sortedChats;

    return sortedChats.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      const matchA = nameA.includes(query);
      const matchB = nameB.includes(query);

      if (matchA && !matchB) return -1;
      if (!matchA && matchB) return 1;
      return 0;
    });
  }, [chats, searchQuery]);

  // ==========================================================
  // LÓGICA DE SELECCIÓN Y ELIMINACIÓN
  // ==========================================================
  const toggleSelection = (recipientId) => {
    setSelectedRecipientIds((prev) => {
      if (prev.includes(recipientId)) {
        return prev.filter((id) => id !== recipientId);
      }
      return [...prev, recipientId];
    });
  };

  const isSelectionMode = selectedRecipientIds.length > 0;

  const handleDeleteSelected = async () => {
    try {
      const response = await fetch(`${HOST}conversation/delete-conversations`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        // Enviamos el arreglo al nuevo endpoint
        body: JSON.stringify({ recipient_ids: selectedRecipientIds }),
      });

      if (response.ok) {
        // Limpiamos visualmente los chats eliminados del estado local
        setChats((prevChats) =>
          prevChats.filter((chat) => !selectedRecipientIds.includes(chat.recipient_id))
        );
        setSelectedRecipientIds([]); // Salimos del modo selección
      } else {
        Alert.alert('Error', 'No se pudieron eliminar las conversaciones.');
      }
    } catch (error) {
      console.error('Error eliminando chats:', error);
    }
  };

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

    // Verificamos si este chat está seleccionado
    const isSelected = selectedRecipientIds.includes(item.recipient_id);

    return (
      <TouchableOpacity
        onLongPress={() => toggleSelection(item.recipient_id)}
        onPress={() => {
          if (isSelectionMode) {
            // Si estamos seleccionando, un toque normal selecciona/deselecciona
            toggleSelection(item.recipient_id);
          } else {
            // Si no, navega al chat
            navigation.navigate('ChatDetail', {
              id: item.conversation_id,
              name: item.name,
              avatar: item.photo,
              recipientId: item.recipient_id,
              username: item.username,
            });
          }
        }}
        className={`flex-row items-center border-b border-slate-800 px-4 py-3 ${
          isSelected ? 'bg-blue-900/60' : ''
        }`}>
        <Image
          source={{ uri: item.photo }}
          className=" mr-3 h-14 w-14 rounded-full bg-slate-700 "
        />

        <View className=" mr-2 flex-1">
          <Text className=" mb-1 text-base font-semibold text-white " numberOfLines={1}>
            {item.name}
          </Text>
          <Text className=" text-sm text-slate-400 " numberOfLines={1}>
            {lastMessageContent}
          </Text>
        </View>

        <View className=" h-11 items-end justify-between ">
          <Text
            className={` text-xs ${
              item.count_unread_messages > 0 ? 'font-semibold text-blue-400' : 'text-slate-500'
            } `}>
            {hora}
          </Text>
          {item.count_unread_messages > 0 && !isSelected && (
            <View className="h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5">
              <Text className="text-xs font-bold text-white">{item.count_unread_messages}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-neutral-900">
      {/* HEADER DE SELECCIÓN (Aparece solo si hay chats seleccionados) */}
      {isSelectionMode && (
        <View className="flex-row items-center justify-between bg-blue-900 px-4 py-3 shadow-md">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => setSelectedRecipientIds([])} className="mr-4">
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-white">{selectedRecipientIds.length}</Text>
          </View>
          <TouchableOpacity onPress={handleDeleteSelected}>
            <Ionicons name="trash-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => String(item.conversation_id)}
        renderItem={renderChatItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
