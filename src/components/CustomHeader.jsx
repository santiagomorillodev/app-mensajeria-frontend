import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function CustomHeader({ title }) {
  const navigation = useNavigation();

  return (
    <View className="w-full flex-row items-center justify-between border-b border-slate-800 bg-slate-900 px-4 pb-4 pt-12">
      <TouchableOpacity
        className="rounded-lg bg-slate-800 p-2 active:bg-slate-700"
        onPress={() => navigation.openDrawer()}>
        <Text className="text-lg font-bold text-white">☰</Text>
      </TouchableOpacity>

      <Text className="text-center text-lg font-bold text-white">{title}</Text>

      <View></View>
    </View>
  );
}
