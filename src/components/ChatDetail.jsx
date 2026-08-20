import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';

import { useEffect, useState } from 'react';

import { useAuth } from '../contexts/TokenContext';

import { useWebSocket } from '../contexts/WebsocketContext';

export default function ChatDetail({ route }) {
  const { name, username, avatar, id: conversationId, recipientId } = route.params;

  const navigation = useNavigation();

  const { userId, token, HOST } = useAuth();

  const { isConnected, sendMessage, incomingMessage, markMessagesAsRead } = useWebSocket();

  const [messages, setMessages] = useState([]);

  const [text, setText] = useState('');

  // ==========================================================
  // OBTENER MENSAJES DE LA CONVERSACIÓN
  // ==========================================================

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

        // El backend ya los manda ASC.
        setMessages(data);
      } catch (error) {
        console.error('❌ Error obteniendo mensajes:', error);
      }
    }

    if (token && conversationId) {
      fetchMessages();
    }
  }, [token, conversationId]);

  // ==========================================================
  // MARCAR COMO LEÍDOS AL ENTRAR
  // ==========================================================

  useEffect(() => {
    if (!isConnected || !conversationId) {
      return;
    }

    markMessagesAsRead(conversationId);
  }, [isConnected, conversationId, markMessagesAsRead]);

  // ==========================================================
  // RECIBIR MENSAJES
  // ==========================================================

  useEffect(() => {
    if (!incomingMessage) {
      return;
    }

    // Ignorar mensajes de otras conversaciones
    if (String(incomingMessage.conversation_id) !== String(conversationId)) {
      return;
    }

    setMessages((currentMessages) => {
      // Evitar duplicados
      const exists = currentMessages.some(
        (message) => String(message.message_id) === String(incomingMessage.message_id)
      );

      if (exists) {
        return currentMessages;
      }

      return [...currentMessages, incomingMessage];
    });

    // Si el mensaje es del otro usuario
    // lo marcamos como leído.
    if (String(incomingMessage.sender_id) !== String(userId)) {
      markMessagesAsRead(conversationId);
    }
  }, [incomingMessage, conversationId, userId, markMessagesAsRead]);

  // ==========================================================
  // ENVIAR MENSAJE
  // ==========================================================

  const handleSend = () => {
    const trimmedText = text.trim();

    if (!trimmedText || !isConnected) {
      return;
    }

    const sent = sendMessage(conversationId, recipientId, trimmedText);

    if (sent) {
      setText('');
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <SafeAreaView className="flex-1 bg-neutral-900">
      <View className="flex-1 bg-neutral-900">
        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <View
          className="
            flex-row
            items-center
            border-b
            border-neutral-800
            px-4
            py-3
          ">
          {avatar && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('PublicProfile', {
                  id: recipientId,

                  userName: `@${username}`,
                })
              }>
              <Image
                source={{
                  uri: avatar,
                }}
                className="
                  mr-4
                  h-12
                  w-12
                  rounded-full
                "
              />
            </TouchableOpacity>
          )}

          <Text
            className="
              text-lg
              font-bold
              text-white
            ">
            {name}
          </Text>
        </View>

        {/* ================================================= */}
        {/* MENSAJES */}
        {/* ================================================= */}

        <View
          className="
            flex-1
            px-3
            py-3
          ">
          <FlatList
            data={messages}

            keyExtractor={(item, index) =>
              item.message_id ? String(item.message_id) : String(index)
            }

            showsVerticalScrollIndicator={false}

            renderItem={({ item }) => {
              const isMe = String(item.sender_id) === String(userId);

              return (
                <View
                  className={`
                    my-1.5
                    max-w-[80%]
                    rounded-2xl
                    p-3

                    ${
                      isMe
                        ? `
                          self-end
                          rounded-br-none
                          bg-blue-600
                        `
                        : `
                          self-start
                          rounded-bl-none
                          bg-neutral-800
                        `
                    }
                  `}>
                  <Text
                    className="
                      text-base
                      text-white
                    ">
                    {item.content}
                  </Text>
                </View>
              );
            }}
          />
        </View>

        {/* ================================================= */}
        {/* INPUT */}
        {/* ================================================= */}

        <View
          className="
            mb-2
            flex-row
            items-center
            px-3
            py-2
          ">
          <TextInput
            className="
              flex-1
              rounded-2xl
              bg-neutral-700
              px-4
              py-3
              text-white
            "

            placeholder="Escribir mensaje..."

            placeholderTextColor="#d1d5db"

            value={text}

            onChangeText={setText}
          />

          <TouchableOpacity
            className={`
              ml-2
              items-center
              justify-center
              rounded-2xl
              px-5
              py-3

              ${isConnected && text.trim() ? 'bg-blue-600' : 'bg-neutral-600'}
            `}

            disabled={!isConnected || !text.trim()}

            onPress={handleSend}>
            <Text
              className="
                font-bold
                text-white
              ">
              Enviar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
