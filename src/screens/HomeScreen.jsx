import { useState } from 'react';
import { View, StatusBar } from 'react-native';
import ChatList from '../components/ChatList';
import { TextInput } from 'react-native-gesture-handler';

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View className="w-full flex-1 bg-slate-200">
      <StatusBar barStyle="dark-content" backgroundColor="#171717" />

      <View className="px-4 py-3">
        <TextInput
          className="elevation-lg font-robotoMedium mb-3 rounded-l-full rounded-r-full bg-white px-5 py-3 text-white shadow shadow-black/80"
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
