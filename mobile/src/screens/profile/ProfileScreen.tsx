import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../../navigation/ProfileStack';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hola, {user?.firstName} 👋</Text>
      <Text style={styles.detail}>{user?.email}</Text>

      <View style={styles.badges}>
        <Text style={styles.badge}>{user?.canDrive ? '🚗 Puede conducir' : '🧍 Solo pasajero'}</Text>
        <Text style={styles.badge}>{user?.vehicleRegistered ? '✅ Vehículo registrado' : '⚠️ Sin vehículo'}</Text>
        <Text style={styles.badge}>{user?.driverVerified ? '✅ Documentos verificados' : '⚠️ Documentos sin verificar'}</Text>
      </View>

      {!user?.vehicleRegistered && (
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('VehicleRegister')}>
          <Text style={styles.secondaryButtonText}>Registrar vehículo</Text>
        </TouchableOpacity>
      )}

      {!user?.driverVerified && (
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Documents')}>
          <Text style={styles.secondaryButtonText}>Verificar documentos</Text>
        </TouchableOpacity>
      )}

      <View style={styles.legalLinks}>
        <TouchableOpacity onPress={() => navigation.navigate('Terms')}>
          <Text style={styles.legalLink}>Términos de servicio</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Privacy')}>
          <Text style={styles.legalLink}>Política de privacidad</Text>
        </TouchableOpacity>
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
  badges: { gap: 8, marginBottom: 24 },
  badge: { fontSize: 14, color: '#374151' },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  secondaryButtonText: { color: '#2563eb', fontWeight: '600' },
  legalLinks: { alignItems: 'center', gap: 8, marginBottom: 24 },
  legalLink: { color: '#6b7280', fontSize: 13, textDecorationLine: 'underline' },
  button: { backgroundColor: '#dc2626', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 24 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
