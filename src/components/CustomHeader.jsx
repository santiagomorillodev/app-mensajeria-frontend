import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function CustomHeader({ title }) {
  // useNavigation nos da acceso al objeto navigation desde cualquier componente
  const navigation = useNavigation();

  return (
    <View className="w-full flex-row items-center justify-between border-b border-slate-800 bg-slate-900 px-4 pb-4 pt-12">
      {/* Botón para abrir el menú lateral (Drawer) */}
      <TouchableOpacity
        className="rounded-lg bg-slate-800 p-2 active:bg-slate-700"
        onPress={() => navigation.openDrawer()}>
        <Text className="text-lg font-bold text-white">☰</Text>
      </TouchableOpacity>

      {/* Título central */}
      <Text className="text-center text-lg font-bold text-white">{title}</Text>

      {/* Espacio reservado o botón derecho (ejemplo: perfil o notificaciones) */}
      <View></View>
    </View>
  );
}
