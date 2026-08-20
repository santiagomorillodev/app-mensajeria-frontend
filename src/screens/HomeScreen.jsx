import { useState } from 'react';
import { View, StatusBar } from 'react-native';
import ChatList from '../components/ChatList';
import { TextInput } from 'react-native-gesture-handler';

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View className="flex-1 bg-neutral-900">
      <StatusBar barStyle="light-content" backgroundColor="#171717" />

      <View className="px-4 py-3">
        <TextInput
          className="rounded-2xl bg-neutral-800 px-3 py-3 text-white"
          placeholder="Buscar chat"
          placeholderTextColor="#4b5563"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ChatList searchQuery={searchQuery} />
    </View>
  );
}
