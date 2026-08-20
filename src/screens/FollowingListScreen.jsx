import { useState } from 'react';
import { StatusBar, View } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import FriendsList from '../components/FriendsList';

export default function FollowingListScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View className="flex-1 items-center bg-neutral-900">
      <StatusBar barStyle="light-content" backgroundColor="#171717" />
      <TextInput
        className="mb-3 w-11/12 rounded-2xl bg-neutral-800 px-3 py-3 text-white"
        placeholder="Buscar amigo"
        placeholderTextColor="#4b5563"
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
      />
      <FriendsList searchQuery={searchQuery} />
    </View>
  );
}
