import { FlatList, Image, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons'; // Asegúrate de tener instalado @expo/vector-icons
import { useAuth } from '../contexts/TokenContext';
import { useWebSocket } from '../contexts/WebsocketContext';

export default function ChatDetail({ route }) {
  const { name, username, avatar, id: conversationId, recipientId } = route.params;
  const navigation = useNavigation();
  const { userId, token, HOST } = useAuth();
  const { isConnected, sendMessage, incomingMessage, markMessagesAsRead } = useWebSocket();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  // 1. NUEVO ESTADO: Ahora es un arreglo para soportar múltiples selecciones
  const [selectedMessageIds, setSelectedMessageIds] = useState([]);

  useEffect(() => {
    async function fetchMessages() {
      try {
        const response = await fetch(`${HOST}messages/chat-${conversationId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Error obteniendo mensajes');
        }

        const data = await response.json();
        setMessages(data);
      } catch (error) {
        console.error('❌ Error obteniendo mensajes:', error);
      }
    }

    if (token && conversationId) {
      fetchMessages();
    }
  }, [token, conversationId]);

  useEffect(() => {
    if (!isConnected || !conversationId) return;
    markMessagesAsRead(conversationId);
  }, [isConnected, conversationId, markMessagesAsRead]);

  useEffect(() => {
    if (!incomingMessage) return;
    if (String(incomingMessage.conversation_id) !== String(conversationId)) return;

    setMessages((currentMessages) => {
      const exists = currentMessages.some(
        (message) => String(message.message_id) === String(incomingMessage.message_id)
      );
      if (exists) return currentMessages;
      return [...currentMessages, incomingMessage];
    });

    if (String(incomingMessage.sender_id) !== String(userId)) {
      markMessagesAsRead(conversationId);
    }
  }, [incomingMessage, conversationId, userId, markMessagesAsRead]);

  const handleSend = () => {
    const trimmedText = text.trim();
    if (!trimmedText || !isConnected) return;

    const sent = sendMessage(conversationId, recipientId, trimmedText);
    if (sent) setText('');
  };

  // 2. FUNCIÓN DE SELECCIÓN
  const toggleSelection = (messageId) => {
    setSelectedMessageIds((prevSelected) => {
      if (prevSelected.includes(messageId)) {
        return prevSelected.filter((id) => id !== messageId);
      }
      return [...prevSelected, messageId];
    });
  };

  // Función de ejemplo para el endpoint
  const handleActionOnSelectedMessages = async () => {
    try {
      const response = await fetch(`${HOST}messages/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        // Enviamos el arreglo en el body coincidiendo con el esquema de Pydantic
        body: JSON.stringify({
          message_ids: selectedMessageIds,
        }),
      });

      if (response.ok) {
        // 1. Limpiamos la selección para salir del "Modo Selección"
        setSelectedMessageIds([]);

        // 2. Opcional: Filtramos los mensajes en el estado local
        // para que desaparezcan de la pantalla inmediatamente sin recargar
        setMessages((prevMessages) =>
          prevMessages.filter((msg) => !selectedMessageIds.includes(msg.message_id))
        );
      } else {
        console.error('Error al borrar los mensajes');
      }
    } catch (error) {
      console.error('Error de red:', error);
    }
  };

  // Variable para saber si estamos en "Modo Selección"
  const isSelectionMode = selectedMessageIds.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-neutral-900">
      <View className="flex-1 bg-neutral-900">
        {/* HEADER DINÁMICO */}
        {isSelectionMode ? (
          // Header cuando hay mensajes seleccionados
          <View className="flex-row items-center justify-between border-b border-neutral-800 bg-blue-900 px-4 py-3">
            <View className="flex-row items-center">
              <TouchableOpacity onPress={() => setSelectedMessageIds([])} className="mr-4">
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-lg font-bold text-white">
                {selectedMessageIds.length} seleccionados
              </Text>
            </View>
            <TouchableOpacity onPress={handleActionOnSelectedMessages}>
              <Ionicons name="trash-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          // Header normal del chat
          <View className="flex-row items-center border-b border-neutral-800 px-4 py-3">
            {avatar && (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('PublicProfile', {
                    id: recipientId,
                    userName: `@${username}`,
                  })
                }>
                <Image source={{ uri: avatar }} className=" mr-4 h-12 w-12 rounded-full" />
              </TouchableOpacity>
            )}
            <Text className=" text-lg font-bold text-white ">{name}</Text>
          </View>
        )}

        {/* LISTA DE MENSAJES */}
        <View className=" flex-1 px-3 py-3">
          <FlatList
            data={messages}
            keyExtractor={(item, index) =>
              item.message_id ? String(item.message_id) : String(index)
            }
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isMe = String(item.sender_id) === String(userId);

              // 3. Revisar si el ID de este mensaje está en el arreglo de seleccionados
              const isSelected = selectedMessageIds.includes(item.message_id);

              return (
                <Pressable
                  // Al mantener presionado, alterna la selección
                  onLongPress={() => toggleSelection(item.message_id)}

                  // Si damos un toque normal y YA estamos en modo selección, alterna la selección sin tener que mantener presionado
                  onPress={() => {
                    if (isSelectionMode) {
                      toggleSelection(item.message_id);
                    }
                  }}
                  className={`my-1.5 max-w-[80%] rounded-2xl p-3 ${
                    isMe
                      ? `self-end rounded-br-none ${
                          isSelected ? 'bg-blue-900' : 'bg-blue-600 active:bg-blue-700'
                        }`
                      : `self-start rounded-bl-none ${
                          isSelected ? 'bg-neutral-600' : 'bg-neutral-800 active:bg-neutral-700'
                        }`
                  }`}>
                  <Text className="text-base text-white">{item.content}</Text>
                </Pressable>
              );
            }}
          />
        </View>

        {/* INPUT DE MENSAJE (Se oculta si estamos seleccionando mensajes) */}
        {!isSelectionMode && (
          <View className=" mb-2 flex-row items-center px-3 py-2">
            <TextInput
              className=" flex-1 rounded-2xl bg-neutral-700 px-4 py-3 text-white"
              placeholder="Escribir mensaje..."
              placeholderTextColor="#d1d5db"
              value={text}
              onChangeText={setText}
            />

            <TouchableOpacity
              className={` ml-2 items-center justify-center rounded-2xl px-5 py-3 ${
                isConnected && text.trim() ? 'bg-blue-600' : 'bg-neutral-600'
              }`}
              disabled={!isConnected || !text.trim()}
              onPress={handleSend}>
              <Text className=" font-bold text-white">Enviar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
