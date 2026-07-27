import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import * as Location from 'expo-location';
import { tripsApi } from '../../api/trips.api';
import { connectSocket } from '../../realtime/socket';
import { useDomainEvent } from '../../realtime/useDomainEvent';
import { useAuth } from '../../context/AuthContext';
import { LeafletMap, LeafletMapHandle, MapMarker } from '../../components/LeafletMap';
import { Trip } from '../../types';

type Props = {
  route: { params: { tripId: string } };
};

// Centro por defecto: Ecuador continental, para cuando el viaje no tiene coordenadas
// geocodificadas todavía (geocoding falló o el proveedor de mapas no está configurado).
const DEFAULT_CENTER = { lat: -1.8312, lng: -78.1834 };
const LOCATION_INTERVAL_MS = 5000;
const LOCATION_MIN_DISTANCE_M = 15;

export default function TripMapScreen({ route }: Props) {
  const { tripId } = route.params;
  const { user } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [driverPosition, setDriverPosition] = useState<{ lat: number; lng: number } | null>(null);
  const mapRef = useRef<LeafletMapHandle>(null);
  const watchSubscription = useRef<Location.LocationSubscription | null>(null);

  const isDriver = trip?.driverId === user?.id;

  useEffect(() => {
    let active = true;
    tripsApi.getById(tripId).then((t) => {
      if (active) {
        setTrip(t);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [tripId]);

  // El pasajero recibe la posición del conductor por Socket.io; el servidor ya filtra
  // para que solo la reciban pasajeros con reserva ACCEPTED en este viaje.
  useDomainEvent<{ tripId: string; lat: number; lng: number }>(
    'trip:location',
    (payload) => {
      if (payload.tripId !== tripId) return;
      setDriverPosition({ lat: payload.lat, lng: payload.lng });
      mapRef.current?.updateMarker({ id: 'driver', lat: payload.lat, lng: payload.lng, label: 'Conductor', color: '#2563eb' });
    },
    [tripId],
  );

  // El conductor transmite su posición mientras el viaje está EN_CURSO.
  useEffect(() => {
    if (!isDriver || trip?.estado !== 'EN_CURSO') return;

    let cancelled = false;

    const start = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso de ubicación requerido', 'Actívalo para transmitir tu posición a los pasajeros.');
        return;
      }

      watchSubscription.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: LOCATION_INTERVAL_MS, distanceInterval: LOCATION_MIN_DISTANCE_M },
        async (loc) => {
          if (cancelled) return;
          const { latitude: lat, longitude: lng } = loc.coords;
          setDriverPosition({ lat, lng });
          mapRef.current?.updateMarker({ id: 'driver', lat, lng, label: 'Tú', color: '#2563eb' });

          const socket = await connectSocket();
          socket?.timeout(5000).emit('trip:location', { tripId, lat, lng }, () => {});
        },
      );
    };
    start();

    return () => {
      cancelled = true;
      watchSubscription.current?.remove();
      watchSubscription.current = null;
    };
  }, [isDriver, trip?.estado, tripId]);

  const load = useCallback(() => {
    tripsApi.getById(tripId).then(setTrip);
  }, [tripId]);
  useDomainEvent('trip:started', load, [load]);

  if (loading || !trip) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (trip.estado !== 'EN_CURSO') {
    return (
      <View style={styles.center}>
        <Text style={styles.info}>El tracking en vivo solo está disponible mientras el viaje está en curso.</Text>
      </View>
    );
  }

  const center = driverPosition
    ?? (trip.latOrigen != null && trip.lngOrigen != null ? { lat: trip.latOrigen, lng: trip.lngOrigen } : DEFAULT_CENTER);

  const initialMarkers: MapMarker[] = [];
  if (trip.latOrigen != null && trip.lngOrigen != null) {
    initialMarkers.push({ id: 'origen', lat: trip.latOrigen, lng: trip.lngOrigen, label: trip.ciudadOrigen, color: '#059669' });
  }
  if (trip.latDestino != null && trip.lngDestino != null) {
    initialMarkers.push({ id: 'destino', lat: trip.latDestino, lng: trip.lngDestino, label: trip.ciudadDestino, color: '#dc2626' });
  }
  if (driverPosition) {
    initialMarkers.push({ id: 'driver', lat: driverPosition.lat, lng: driverPosition.lng, label: isDriver ? 'Tú' : 'Conductor', color: '#2563eb' });
  }

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          {isDriver ? 'Transmitiendo tu ubicación a los pasajeros' : 'Ubicación del conductor en vivo'}
        </Text>
      </View>
      <LeafletMap ref={mapRef} center={center} markers={initialMarkers} zoom={13} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  info: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  banner: { backgroundColor: '#111827', padding: 10 },
  bannerText: { color: '#fff', textAlign: 'center', fontSize: 13, fontWeight: '600' },
});
