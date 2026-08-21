import { useState } from 'react';
import { View, Text, Pressable, StatusBar, TouchableOpacity, Modal } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import { useAuth } from '../contexts/TokenContext';

export default function LoginScreen({ navigation }) {
  // Estados para Login y Registro
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('gaspi');
  const [password, setPassword] = useState('1234');

  // Estado para la modal de éxito
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [isLoginView, setIsLoginView] = useState(true);
  const { login, HOST } = useAuth();

  // Funciones para restringir la entrada a solo dígitos
  const handleDayChange = (text) => setDay(text.replace(/[^0-9]/g, ''));
  const handleMonthChange = (text) => setMonth(text.replace(/[^0-9]/g, ''));
  const handleYearChange = (text) => setYear(text.replace(/[^0-9]/g, ''));

  // Cálculo de edad exacta
  const calculateAge = (d, m, y) => {
    const dayNum = parseInt(d, 10);
    const monthNum = parseInt(m, 10);
    const yearNum = parseInt(y, 10);

    if (!dayNum || !monthNum || !yearNum) return null;
    if (dayNum < 1 || dayNum > 31 || monthNum < 1 || monthNum > 12 || y.length !== 4) return null;

    const today = new Date();
    const birth = new Date(yearNum, monthNum - 1, dayNum);

    let calculatedAge = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      calculatedAge--;
    }

    return calculatedAge >= 0 ? calculatedAge : null;
  };

  const calculatedAge = calculateAge(day, month, year);

  // Petición de Login
  async function handleLogin() {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    try {
      const response = await fetch(`${HOST}login`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        login(data);
        navigation.replace('MainApp');
      } else {
        const errorData = await response.json();
        console.error('Login fallido:', errorData);
      }
    } catch (error) {
      console.error('Error de red en Login:', error);
    }
  }

  // Petición de Registro alineada con UserCreate
  async function handleRegister() {
    if (calculatedAge === null) {
      console.error('Proporciona una fecha válida para calcular la edad');
      return;
    }

    // Payload exacto según UserCreate de Pydantic
    const payload = {
      name,
      age: calculatedAge,
      email,
      username,
      password,
    };

    try {
      const response = await fetch(`${HOST}register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.status === 200 || response.status === 201) {
        // Muestra la modal cuando el backend crea el usuario con éxito
        setShowSuccessModal(true);
      } else {
        const errorData = await response.json();
        console.error('Registro fallido:', errorData);
      }
    } catch (error) {
      console.error('Error de red en Registro:', error);
    }
  }

  const handleCloseModalAndGoToLogin = () => {
    setShowSuccessModal(false);
    setIsLoginView(true); // Cambia a la vista de login
  };

  return (
    <View className="flex-1 items-center justify-center bg-neutral-900 p-5">
      <StatusBar barStyle="light-content" backgroundColor="#171717" />

      {/* MODAL DE ÉXITO AL REGISTRAR */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSuccessModal}
        onRequestClose={handleCloseModalAndGoToLogin}>
        <View className="flex-1 items-center justify-center bg-black/60 p-5">
          <View className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <View className="mx-auto mb-4 h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Text className="text-xl text-green-600">✓</Text>
            </View>

            <Text className="mb-2 text-center text-xl font-bold text-neutral-800">
              ¡Cuenta Creada!
            </Text>
            <Text className="mb-6 text-center text-sm text-neutral-600">
              Tu cuenta se ha creado correctamente. Por favor, inicia sesión para continuar.
            </Text>

            <Pressable
              className="w-full rounded-lg bg-blue-500 py-3 active:bg-blue-700"
              onPress={handleCloseModalAndGoToLogin}>
              <Text className="text-center font-semibold text-white">Ir al Login</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {isLoginView ? (
        /* VISTA DE INICIO DE SESIÓN */
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-md">
          <Text className="mb-6 text-center text-2xl font-bold">Iniciar Sesión</Text>

          <TextInput
            className="mb-4 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Usuario"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            className="mb-4 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Contraseña"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={password}
            onChangeText={setPassword}
          />

          <View className="flex-row justify-center">
            <Text className="text-neutral-600">¿No tienes una cuenta?</Text>
            <TouchableOpacity onPress={() => setIsLoginView(false)}>
              <Text className="font-bold text-blue-500"> Regístrate</Text>
            </TouchableOpacity>
          </View>

          <Pressable
            className="mb-2 mt-5 w-full items-center rounded-lg bg-blue-500 py-3 active:bg-blue-700"
            onPress={handleLogin}>
            <Text className="font-semibold text-white">Ingresar</Text>
          </Pressable>
        </View>
      ) : (
        /* VISTA DE REGISTRO */
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-md">
          <Text className="mb-6 text-center text-2xl font-bold">Crear Cuenta</Text>

          <TextInput
            className="mb-3 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Nombre completo"
            placeholderTextColor="#94a3b8"
            value={name}
            onChangeText={setName}
          />

          <View className="mb-3">
            <Text className="mb-1 text-xs font-semibold text-neutral-600">Fecha de Nacimiento</Text>
            <View className="flex-row gap-2">
              <TextInput
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-center text-neutral-800 focus:border-blue-500"
                placeholder="Día"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                maxLength={2}
                value={day}
                onChangeText={handleDayChange}
              />
              <TextInput
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-center text-neutral-800 focus:border-blue-500"
                placeholder="Mes"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                maxLength={2}
                value={month}
                onChangeText={handleMonthChange}
              />
              <TextInput
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-3 text-center text-neutral-800 focus:border-blue-500"
                placeholder="Año"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                maxLength={4}
                value={year}
                onChangeText={handleYearChange}
              />
            </View>

            {calculatedAge !== null && (
              <Text className="mt-1 text-right text-xs font-semibold text-blue-600">
                Edad calculada: {calculatedAge} años
              </Text>
            )}
          </View>

          <TextInput
            className="mb-3 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Correo electrónico"
            placeholderTextColor="#94a3b8"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            className="mb-3 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Nombre de usuario"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            className="mb-4 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-neutral-800 focus:border-blue-500"
            placeholder="Contraseña"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={password}
            onChangeText={setPassword}
          />

          <View className="flex-row justify-center">
            <Text className="text-neutral-600">¿Ya tienes una cuenta?</Text>
            <TouchableOpacity onPress={() => setIsLoginView(true)}>
              <Text className="font-bold text-blue-500"> Iniciar sesión</Text>
            </TouchableOpacity>
          </View>

          <Pressable
            className="mb-2 mt-5 w-full items-center rounded-lg bg-blue-500 py-3 active:bg-blue-700"
            onPress={handleRegister}>
            <Text className="font-semibold text-white">Registrarse</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
