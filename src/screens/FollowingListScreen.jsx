import { useState } from 'react';
import { StatusBar, View } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import FriendsList from '../components/FriendsList';

export default function FollowingListScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View className="flex-1 items-center bg-slate-200">
      <StatusBar barStyle="dark-content" backgroundColor="#171717" />
      <TextInput
        className="font-poppins mb-3 mt-7 w-11/12 rounded-2xl bg-white px-3 py-3 text-black"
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
