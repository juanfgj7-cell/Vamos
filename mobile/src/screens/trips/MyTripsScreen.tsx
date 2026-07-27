import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { tripsApi } from '../../api/trips.api';
import { bookingsApi } from '../../api/bookings.api';
import { useAuth } from '../../context/AuthContext';
import { useDomainEvents } from '../../realtime/useDomainEvent';
import { DOMAIN_EVENTS } from '../../realtime/notificationMessages';
import { Booking, Trip } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MyTripsStackParamList } from '../../navigation/MyTripsStack';

type Props = NativeStackScreenProps<MyTripsStackParamList, 'MyTrips'>;

export default function MyTripsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [driverTrips, setDriverTrips] = useState<Trip[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [trips, myBookings] = await Promise.all([
        user?.vehicleRegistered ? tripsApi.myTrips() : Promise.resolve([]),
        bookingsApi.myBookings(),
      ]);
      setDriverTrips(trips);
      setBookings(myBookings);
    } finally {
      setLoading(false);
    }
  }, [user?.vehicleRegistered]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Refresco en vivo: cualquier cambio de reserva/viaje/pago mientras esta pantalla
  // está montada vuelve a cargar las listas sin esperar a que el usuario navegue.
  useDomainEvents(DOMAIN_EVENTS, load, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Como conductor</Text>
        {user?.vehicleRegistered ? (
          <TouchableOpacity style={styles.publishButton} onPress={() => navigation.navigate('PublishTrip')}>
            <Text style={styles.publishButtonText}>+ Publicar viaje</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.hint}>Registra un vehículo en tu Perfil para publicar viajes</Text>
        )}
      </View>

      <FlatList
        data={driverTrips}
        keyExtractor={(item) => item.id}
        style={styles.shortList}
        ListEmptyComponent={<Text style={styles.empty}>Aún no has publicado viajes</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TripDetail', { tripId: item.id })}>
            <Text style={styles.route}>{item.ciudadOrigen} → {item.ciudadDestino}</Text>
            <Text style={styles.detail}>{new Date(item.fechaSalida).toLocaleString()} · {item.estado}</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.sectionTitle}>Como pasajero</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Aún no tienes reservas</Text>}
        renderItem={({ item }) => {
          const driverName = `${item.trip.driver.firstName} ${item.trip.driver.lastName}`;
          return (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TripDetail', { tripId: item.tripId })}>
              <Text style={styles.route}>{item.trip.ciudadOrigen} → {item.trip.ciudadDestino}</Text>
              <Text style={styles.detail}>{new Date(item.trip.fechaSalida).toLocaleString()} · {item.estado}</Text>
              <Text style={styles.detail}>{item.asientos} asiento(s) · ${item.totalPagado.toFixed(2)}</Text>
              <View style={styles.actionsRow}>
                {['PENDING', 'ACCEPTED', 'COMPLETED'].includes(item.estado) && (
                  <TouchableOpacity
                    style={styles.chatButton}
                    onPress={() => navigation.navigate('Chat', { bookingId: item.id, counterpartName: driverName })}
                  >
                    <Text style={styles.rateButtonText}>Chat</Text>
                  </TouchableOpacity>
                )}
                {['PENDING', 'ACCEPTED'].includes(item.estado) && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => navigation.navigate('CancelBooking', { bookingId: item.id })}
                  >
                    <Text style={styles.rateButtonText}>Cancelar reserva</Text>
                  </TouchableOpacity>
                )}
                {item.estado === 'COMPLETED' && (
                  <TouchableOpacity
                    style={styles.rateButton}
                    onPress={() => navigation.navigate('Rating', { bookingId: item.id, counterpartName: driverName })}
                  >
                    <Text style={styles.rateButtonText}>Calificar conductor</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginTop: 8, marginBottom: 6 },
  hint: { fontSize: 13, color: '#6b7280' },
  publishButton: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, alignSelf: 'flex-start' },
  publishButtonText: { color: '#fff', fontWeight: '600' },
  shortList: { maxHeight: 180 },
  empty: { color: '#6b7280', fontSize: 13, marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 12, marginBottom: 8 },
  route: { fontSize: 15, fontWeight: '700', color: '#111827' },
  detail: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  rateButton: { backgroundColor: '#f59e0b', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10, marginTop: 8 },
  rateButtonText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chatButton: { backgroundColor: '#059669', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10, marginTop: 8 },
  cancelButton: { backgroundColor: '#dc2626', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10, marginTop: 8 },
});
