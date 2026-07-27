import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, TextInput, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { tripsApi } from '../../api/trips.api';
import { bookingsApi } from '../../api/bookings.api';
import { useAuth } from '../../context/AuthContext';
import { useDomainEvents } from '../../realtime/useDomainEvent';
import { PassengerGroups, Trip } from '../../types';

const TRIP_DETAIL_EVENTS = [
  'booking:created', 'booking:accepted', 'booking:rejected', 'booking:cancelled',
  'trip:started', 'trip:finalized', 'trip:cancelled',
];

// Se usa tanto desde el stack de búsqueda (SearchStack) como desde el de mis viajes (MyTripsStack);
// ambos declaran las mismas rutas 'TripDetail', 'Rating' y 'Chat' con la misma forma de parámetros.
type Props = {
  route: { params: { tripId: string } };
  navigation: {
    goBack: () => void;
    navigate: {
      (screen: 'Rating' | 'Chat', params: { bookingId: string; counterpartName: string }): void;
      (screen: 'TripMap', params: { tripId: string }): void;
    };
  };
};

export default function TripDetailScreen({ route, navigation }: Props) {
  const { tripId } = route.params;
  const { user } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [passengers, setPassengers] = useState<PassengerGroups | null>(null);
  const [loading, setLoading] = useState(true);
  const [asientos, setAsientos] = useState('1');
  const [busy, setBusy] = useState(false);

  const isDriver = trip?.driverId === user?.id;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const t = await tripsApi.getById(tripId);
      setTrip(t);
      if (t.driverId === user?.id) {
        const p = await tripsApi.getPassengers(tripId);
        setPassengers(p);
      }
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo cargar el viaje');
    } finally {
      setLoading(false);
    }
  }, [tripId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Refresco en vivo scoped a este viaje: si alguien reserva/acepta/cancela mientras
  // esta pantalla está abierta, se refleja sin que el usuario tenga que salir y volver.
  useDomainEvents(
    TRIP_DETAIL_EVENTS,
    (payload: { tripId?: string }) => {
      if (payload?.tripId === tripId) load();
    },
    [tripId, load],
  );

  const onBook = async () => {
    setBusy(true);
    try {
      await bookingsApi.create(tripId, Number(asientos) || 1);
      Alert.alert('Reserva enviada', 'El conductor debe aceptarla. Revisa "Mis viajes" para ver el estado.');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('No se pudo reservar', err?.response?.data?.message ?? 'Intenta de nuevo');
    } finally {
      setBusy(false);
    }
  };

  const onAccept = async (bookingId: string) => {
    setBusy(true);
    try {
      await bookingsApi.accept(bookingId);
      await load();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo aceptar');
    } finally {
      setBusy(false);
    }
  };

  const onReject = async (bookingId: string) => {
    setBusy(true);
    try {
      await bookingsApi.reject(bookingId);
      await load();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo rechazar');
    } finally {
      setBusy(false);
    }
  };

  const onChangeStatus = async (estado: 'EN_CURSO' | 'FINALIZADO' | 'CANCELADO') => {
    setBusy(true);
    try {
      await tripsApi.updateStatus(tripId, estado);
      await load();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'No se pudo cambiar el estado');
    } finally {
      setBusy(false);
    }
  };

  if (loading || !trip) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.route}>{trip.ciudadOrigen} → {trip.ciudadDestino}</Text>
      <Text style={styles.detail}>{new Date(trip.fechaSalida).toLocaleString()}</Text>
      <Text style={styles.detail}>Conductor: {trip.driver.firstName} {trip.driver.lastName}</Text>
      <Text style={styles.detail}>Vehículo: {trip.vehicle.marca} {trip.vehicle.modelo} ({trip.vehicle.tipo})</Text>
      <Text style={styles.detail}>Estado: {trip.estado}</Text>
      <Text style={styles.price}>${trip.precioPorAsiento.toFixed(2)} / asiento · {trip.asientosDisponibles} disponibles</Text>

      {trip.estado === 'EN_CURSO' && (
        <TouchableOpacity style={styles.mapButton} onPress={() => navigation.navigate('TripMap', { tripId })}>
          <Text style={styles.buttonText}>📍 Ver mapa en vivo</Text>
        </TouchableOpacity>
      )}

      {!isDriver && trip.estado === 'PUBLICADO' && trip.asientosDisponibles > 0 && (
        <View style={styles.bookBox}>
          <Text style={styles.label}>Asientos a reservar</Text>
          <TextInput style={styles.input} keyboardType="number-pad" value={asientos} onChangeText={setAsientos} />
          <TouchableOpacity style={styles.button} onPress={onBook} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Reservar</Text>}
          </TouchableOpacity>
        </View>
      )}

      {isDriver && (
        <View style={styles.driverBox}>
          <Text style={styles.sectionTitle}>Gestión del viaje</Text>

          <View style={styles.statusRow}>
            {trip.estado === 'PUBLICADO' && (
              <TouchableOpacity style={styles.smallButton} onPress={() => onChangeStatus('EN_CURSO')} disabled={busy}>
                <Text style={styles.smallButtonText}>Iniciar viaje</Text>
              </TouchableOpacity>
            )}
            {trip.estado === 'EN_CURSO' && (
              <TouchableOpacity style={styles.smallButton} onPress={() => onChangeStatus('FINALIZADO')} disabled={busy}>
                <Text style={styles.smallButtonText}>Finalizar viaje</Text>
              </TouchableOpacity>
            )}
            {['PUBLICADO', 'COMPLETO'].includes(trip.estado) && (
              <TouchableOpacity style={[styles.smallButton, styles.dangerButton]} onPress={() => onChangeStatus('CANCELADO')} disabled={busy}>
                <Text style={styles.smallButtonText}>Cancelar viaje</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.sectionTitle}>Pasajeros pendientes</Text>
          {passengers?.pendientes.length ? (
            passengers.pendientes.map((p) => (
              <View key={p.id} style={styles.passengerCard}>
                <Text style={styles.detail}>{p.passenger.firstName} {p.passenger.lastName} · {p.asientos} asiento(s)</Text>
                <View style={styles.statusRow}>
                  <TouchableOpacity style={styles.smallButton} onPress={() => onAccept(p.id)} disabled={busy}>
                    <Text style={styles.smallButtonText}>Aceptar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.smallButton, styles.dangerButton]} onPress={() => onReject(p.id)} disabled={busy}>
                    <Text style={styles.smallButtonText}>Rechazar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.detail}>No hay solicitudes pendientes</Text>
          )}

          <Text style={styles.sectionTitle}>Pasajeros aceptados</Text>
          {passengers?.aceptados.length ? (
            passengers.aceptados.map((p) => (
              <View key={p.id} style={styles.passengerCard}>
                <Text style={styles.detail}>{p.passenger.firstName} {p.passenger.lastName} · {p.asientos} asiento(s)</Text>
                <TouchableOpacity
                  style={styles.chatButton}
                  onPress={() => navigation.navigate('Chat', {
                    bookingId: p.id,
                    counterpartName: `${p.passenger.firstName} ${p.passenger.lastName}`,
                  })}
                >
                  <Text style={styles.smallButtonText}>Chat</Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.detail}>Ninguno todavía</Text>
          )}

          {!!passengers?.completados.length && (
            <>
              <Text style={styles.sectionTitle}>Viaje completado</Text>
              {passengers.completados.map((p) => (
                <View key={p.id} style={styles.passengerCard}>
                  <Text style={styles.detail}>{p.passenger.firstName} {p.passenger.lastName} · {p.asientos} asiento(s)</Text>
                  <View style={styles.statusRow}>
                    <TouchableOpacity
                      style={styles.chatButton}
                      onPress={() => navigation.navigate('Chat', {
                        bookingId: p.id,
                        counterpartName: `${p.passenger.firstName} ${p.passenger.lastName}`,
                      })}
                    >
                      <Text style={styles.smallButtonText}>Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rateButton}
                      onPress={() => navigation.navigate('Rating', {
                        bookingId: p.id,
                        counterpartName: `${p.passenger.firstName} ${p.passenger.lastName}`,
                      })}
                    >
                      <Text style={styles.smallButtonText}>Calificar pasajero</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  route: { fontSize: 20, fontWeight: '700', color: '#111827' },
  detail: { fontSize: 14, color: '#374151', marginTop: 4 },
  price: { fontSize: 16, fontWeight: '600', color: '#2563eb', marginTop: 10 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 16, width: 80 },
  mapButton: { backgroundColor: '#111827', borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 12 },
  bookBox: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  driverBox: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 14, marginBottom: 6 },
  statusRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  smallButton: { backgroundColor: '#2563eb', borderRadius: 6, paddingVertical: 8, paddingHorizontal: 12 },
  dangerButton: { backgroundColor: '#dc2626' },
  smallButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  passengerCard: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 10, marginBottom: 8 },
  rateButton: { backgroundColor: '#f59e0b', borderRadius: 6, paddingVertical: 8, paddingHorizontal: 12, alignSelf: 'flex-start', marginTop: 8 },
  chatButton: { backgroundColor: '#059669', borderRadius: 6, paddingVertical: 8, paddingHorizontal: 12, alignSelf: 'flex-start', marginTop: 8 },
});
