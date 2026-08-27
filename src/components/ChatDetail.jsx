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
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/TokenContext';
import { useWebSocket } from '../contexts/WebsocketContext';
import GlobalLayout from './GlobalLayout';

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
    <View className="flex-1 bg-slate-200">
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={keyboardVisible ? (Platform.OS === 'ios' ? 'padding' : 'height') : undefined}
        keyboardVerticalOffset={0}>
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
          <View className="flex-1 rounded-b-3xl">
            {isSelectionMode ? (
              <View className="flex-row items-center justify-between   bg-blue-900 px-4 py-3">
                <View className="flex-row items-center">
                  <TouchableOpacity onPress={() => setSelectedMessageIds([])} className="mr-4">
                    <Ionicons name="close" size={24} color="white" />
                  </TouchableOpacity>
                  <Text className="font-poppinsBold text-lg text-white">
                    {selectedMessageIds.length} seleccionados
                  </Text>
                </View>
                <TouchableOpacity onPress={handleActionOnSelectedMessages}>
                  <Ionicons name="trash-outline" size={24} color="white" />
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row items-center bg-slate-200 px-4 py-3">
                {avatar && (
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('PublicProfile', {
                        id: recipientId,
                        userName: `@${username}`,
                      })
                    }>
                    <Image source={{ uri: avatar }} className="mr-4 h-14 w-14 rounded-full" />
                  </TouchableOpacity>
                )}
                <View>
                  <Text className="font-poppinsBold text-2xl text-neutral-800">{name}</Text>
                  <Text className="font-poppinsSemiBold text-neutral-600">@{username}</Text>
                </View>
              </View>
            )}
            <GlobalLayout>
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
                        className={`my-1.5 max-w-[80%] rounded-2xl p-3  ${
                          isMe
                            ? `self-end rounded-br-none ${
                                isSelected ? 'bg-blue-900' : 'bg-blue-600 active:bg-blue-700'
                              }`
                            : `self-start rounded-bl-none ${
                                isSelected
                                  ? 'bg-neutral-600'
                                  : 'bg-neutral-950 active:bg-neutral-700'
                              }`
                        }`}>
                        <Text className="font-poppinsSemiBold text-base text-white">
                          {item.content}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </View>

              {!isSelectionMode && (
                <View
                  className={`mx-auto w-[95%] flex-row items-center rounded-3xl bg-white px-3 ${keyboardVisible ? 'mb-3 pb-3' : 'mb-8'} pt-2`}
                  style={{
                    elevation: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -3 },
                    shadowOpacity: 0.18,
                    shadowRadius: 5,
                  }}>
                  <TextInput
                    className="font-poppins flex-1 rounded-2xl px-4 py-3 text-neutral-800"
                    placeholder="Escribir mensaje..."
                    placeholderTextColor="#525252"
                    value={text}
                    onChangeText={setText}
                    multiline
                    blurOnSubmit={false}
                    keyboardShouldPersistTaps="handled"
                  />

                  <TouchableOpacity
                    className={`ml-2 items-center justify-center rounded-2xl px-5 py-3 `}
                    disabled={!isConnected || !text.trim()}
                    onPress={handleSend}>
                    <Ionicons
                      name="send"
                      size={24}
                      color={isConnected && text.trim() ? '#60a5fa' : '#111111'}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </GlobalLayout>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
