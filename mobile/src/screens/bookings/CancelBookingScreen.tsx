import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { bookingsApi } from '../../api/bookings.api';

// Se usa desde SearchStack y MyTripsStack, ambos declaran la misma ruta
// 'CancelBooking' con { bookingId: string }.
type Props = {
  route: { params: { bookingId: string } };
  navigation: { goBack: () => void };
};

export default function CancelBookingScreen({ route, navigation }: Props) {
  const { bookingId } = route.params;
  const [motivo, setMotivo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (motivo.trim().length < 5) {
      Alert.alert('Motivo requerido', 'Escribe al menos 5 caracteres explicando el motivo.');
      return;
    }
    setSubmitting(true);
    try {
      await bookingsApi.cancel(bookingId, motivo.trim(), descripcion.trim() || undefined);
      Alert.alert('Reserva cancelada');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('No se pudo cancelar', err?.response?.data?.message ?? 'Intenta de nuevo');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cancelar reserva</Text>
      <Text style={styles.subtitle}>Cuéntanos por qué cancelas, esto queda registrado.</Text>

      <TextInput
        style={styles.input}
        placeholder="Motivo (obligatorio)"
        value={motivo}
        onChangeText={setMotivo}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="Detalles adicionales (opcional)"
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
      />

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirmar cancelación</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16, minHeight: 60, textAlignVertical: 'top' },
  button: { backgroundColor: '#dc2626', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
