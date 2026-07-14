import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { tripsApi } from '../../api/trips.api';
import { Trip } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SearchStackParamList } from '../../navigation/SearchStack';

type Props = NativeStackScreenProps<SearchStackParamList, 'SearchTrips'>;

export default function SearchTripsScreen({ navigation }: Props) {
  const [ciudadOrigen, setCiudadOrigen] = useState('');
  const [ciudadDestino, setCiudadDestino] = useState('');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const onSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await tripsApi.search({
        ciudadOrigen: ciudadOrigen.trim() || undefined,
        ciudadDestino: ciudadDestino.trim() || undefined,
      });
      setTrips(result.data);
      setSearched(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo buscar viajes');
    } finally {
      setLoading(false);
    }
  }, [ciudadOrigen, ciudadDestino]);

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Ciudad de origen (ej. Quito)" value={ciudadOrigen} onChangeText={setCiudadOrigen} />
      <TextInput style={styles.input} placeholder="Ciudad de destino (ej. Guayaquil)" value={ciudadDestino} onChangeText={setCiudadDestino} />

      <TouchableOpacity style={styles.button} onPress={onSearch} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Buscar viajes</Text>}
      </TouchableOpacity>

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        style={styles.list}
        data={trips}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          searched && !loading ? <Text style={styles.empty}>No se encontraron viajes</Text> : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('TripDetail', { tripId: item.id })}>
            <Text style={styles.route}>{item.ciudadOrigen} → {item.ciudadDestino}</Text>
            <Text style={styles.detail}>{new Date(item.fechaSalida).toLocaleString()}</Text>
            <Text style={styles.detail}>{item.driver.firstName} {item.driver.lastName} · {item.asientosDisponibles} asientos disponibles</Text>
            <Text style={styles.price}>${item.precioPorAsiento.toFixed(2)} / asiento</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 16 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#dc2626', marginBottom: 8 },
  list: { marginTop: 8 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
  card: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 14, marginBottom: 10 },
  route: { fontSize: 16, fontWeight: '700', color: '#111827' },
  detail: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  price: { fontSize: 15, fontWeight: '600', color: '#2563eb', marginTop: 6 },
});
