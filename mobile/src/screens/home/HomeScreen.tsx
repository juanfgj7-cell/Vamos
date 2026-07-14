import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hola, {user?.firstName} 👋</Text>
      <Text style={styles.detail}>{user?.email}</Text>

      <View style={styles.badges}>
        <Text style={styles.badge}>{user?.canDrive ? '🚗 Puede conducir' : '🧍 Solo pasajero'}</Text>
        <Text style={styles.badge}>{user?.vehicleRegistered ? '✅ Vehículo registrado' : '⚠️ Sin vehículo'}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  greeting: { fontSize: 22, fontWeight: '700', color: '#111827' },
  detail: { fontSize: 14, color: '#6b7280', marginTop: 4, marginBottom: 24 },
  badges: { gap: 8, marginBottom: 32 },
  badge: { fontSize: 14, color: '#374151' },
  button: { backgroundColor: '#dc2626', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 24 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
