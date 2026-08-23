import {
  FlatList,
  Image,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';
import { useWebSocket } from '../contexts/WebsocketContext';

export default function ChatDetail({ route }) {
  const { name, username, avatar, id: conversationId, recipientId } = route.params;
  const navigation = useNavigation();
  const { userId, token, HOST } = useAuth();
  const { isConnected, sendMessage, incomingMessage, markMessagesAsRead } = useWebSocket();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [selectedMessageIds, setSelectedMessageIds] = useState([]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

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
  }, [token, conversationId, HOST]);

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

  useEffect(() => {
    const keyboardDidShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
      }
    );

    const keyboardDidHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShow.remove();
      keyboardDidHide.remove();
    };
  }, []);

  const handleSend = () => {
    const trimmedText = text.trim();
    if (!trimmedText || !isConnected) return;

    const sent = sendMessage(conversationId, recipientId, trimmedText);
    if (sent) setText('');
  };

  const toggleSelection = (messageId) => {
    setSelectedMessageIds((prevSelected) => {
      if (prevSelected.includes(messageId)) {
        return prevSelected.filter((id) => id !== messageId);
      }
      return [...prevSelected, messageId];
    });
  };

  const handleActionOnSelectedMessages = async () => {
    try {
      const response = await fetch(`${HOST}messages/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message_ids: selectedMessageIds,
        }),
      });

      if (response.ok) {
        setSelectedMessageIds([]);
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

  const isSelectionMode = selectedMessageIds.length > 0;

  return (
    <View className="flex-1 bg-neutral-900">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={keyboardVisible ? (Platform.OS === 'ios' ? 'padding' : 'height') : undefined}
        keyboardVerticalOffset={0}>
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
          <View className="flex-1 bg-neutral-900">
            {isSelectionMode ? (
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
              <View className="flex-row items-center border-b border-neutral-800 px-4 py-3">
                {avatar && (
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('PublicProfile', {
                        id: recipientId,
                        userName: `@${username}`,
                      })
                    }>
                    <Image source={{ uri: avatar }} className="mr-4 h-12 w-12 rounded-full" />
                  </TouchableOpacity>
                )}
                <Text className="text-lg font-bold text-white">{name}</Text>
              </View>
            )}

            <View className="flex-1 px-3 py-3">
              <FlatList
                data={messages}
                keyExtractor={(item, index) =>
                  item.message_id ? String(item.message_id) : String(index)
                }
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 12 }}
                renderItem={({ item }) => {
                  const isMe = String(item.sender_id) === String(userId);
                  const isSelected = selectedMessageIds.includes(item.message_id);

                  return (
                    <Pressable
                      onLongPress={() => toggleSelection(item.message_id)}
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

            {!isSelectionMode && (
              <View
                className={`flex-row items-center bg-neutral-900 px-3 ${keyboardVisible ? 'pb-3' : 'pb-8'} pt-2`}>
                <TextInput
                  className="flex-1 rounded-2xl bg-neutral-700 px-4 py-3 text-white"
                  placeholder="Escribir mensaje..."
                  placeholderTextColor="#d1d5db"
                  value={text}
                  onChangeText={setText}
                  multiline
                  blurOnSubmit={false}
                  keyboardShouldPersistTaps="handled"
                />

                <TouchableOpacity
                  className={`ml-2 items-center justify-center rounded-2xl px-5 py-3 ${
                    isConnected && text.trim() ? 'bg-blue-600' : 'bg-neutral-600'
                  }`}
                  disabled={!isConnected || !text.trim()}
                  onPress={handleSend}>
                  <Text className="font-bold text-white">Enviar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
