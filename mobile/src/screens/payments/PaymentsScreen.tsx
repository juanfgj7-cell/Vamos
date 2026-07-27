import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { paymentsApi } from '../../api/payments.api';
import { useDomainEvents } from '../../realtime/useDomainEvent';
import { Payment } from '../../types';

const PAYMENT_EVENTS = ['payment:confirmed', 'payment:rejected', 'trip:finalized'];

const ESTADO_LABEL: Record<Payment['estado'], string> = {
  PENDIENTE: 'Pendiente',
  PAGADO: 'Pagado',
  FALLIDO: 'Fallido',
  REEMBOLSADO: 'Reembolsado',
};

export default function PaymentsScreen() {
  const [received, setReceived] = useState<Payment[]>([]);
  const [made, setMade] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, m] = await Promise.all([paymentsApi.receivedPayments(), paymentsApi.myPayments()]);
      setReceived(r);
      setMade(m);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useDomainEvents(PAYMENT_EVENTS, load, [load]);

  const onConfirm = async (id: string) => {
    setBusyId(id);
    try {
      await paymentsApi.confirm(id);
      await load();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo confirmar el pago');
    } finally {
      setBusyId(null);
    }
  };

  const onReject = async (id: string) => {
    setBusyId(id);
    try {
      await paymentsApi.reject(id);
      await load();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo marcar el pago como fallido');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Por confirmar (como conductor)</Text>
      <FlatList
        data={received.filter((p) => p.estado === 'PENDIENTE')}
        keyExtractor={(item) => item.id}
        style={styles.shortList}
        ListEmptyComponent={<Text style={styles.empty}>No tienes pagos pendientes por confirmar</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.route}>{item.booking.trip.ciudadOrigen} → {item.booking.trip.ciudadDestino}</Text>
            <Text style={styles.detail}>{item.booking.passenger.firstName} {item.booking.passenger.lastName} · ${item.monto.toFixed(2)}</Text>
            <View style={styles.row}>
              <TouchableOpacity style={styles.button} onPress={() => onConfirm(item.id)} disabled={busyId === item.id}>
                {busyId === item.id ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.buttonText}>Confirmar recibido</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={() => onReject(item.id)} disabled={busyId === item.id}>
                <Text style={styles.buttonText}>Fallido</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>Mis pagos (como pasajero)</Text>
      <FlatList
        data={made}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Aún no tienes pagos registrados</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.route}>{item.booking.trip.ciudadOrigen} → {item.booking.trip.ciudadDestino}</Text>
            <Text style={styles.detail}>${item.monto.toFixed(2)} · {ESTADO_LABEL[item.estado]}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginTop: 8, marginBottom: 6 },
  shortList: { maxHeight: 220 },
  empty: { color: '#6b7280', fontSize: 13, marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 12, marginBottom: 8 },
  route: { fontSize: 15, fontWeight: '700', color: '#111827' },
  detail: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  button: { backgroundColor: '#2563eb', borderRadius: 6, paddingVertical: 8, paddingHorizontal: 12 },
  dangerButton: { backgroundColor: '#dc2626' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
