import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { tripsApi } from '../../api/trips.api';
import { vehiclesApi } from '../../api/vehicles.api';
import { Vehicle } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MyTripsStackParamList } from '../../navigation/MyTripsStack';

type Props = NativeStackScreenProps<MyTripsStackParamList, 'PublishTrip'>;

export default function PublishTripScreen({ navigation }: Props) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);
  const [form, setForm] = useState({
    ciudadOrigen: '',
    ciudadDestino: '',
    puntoSalida: '',
    puntoLlegada: '',
    fechaSalida: '', // ISO, ej. 2026-08-01T14:00:00-05:00
    asientosTotal: '',
    precioPorAsiento: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    vehiclesApi.getOwn().then(setVehicle).finally(() => setLoadingVehicle(false));
  }, []);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async () => {
    if (!vehicle) return;
    setError(null);
    setSubmitting(true);
    try {
      await tripsApi.publish({
        vehicleId: vehicle.id,
        ciudadOrigen: form.ciudadOrigen,
        ciudadDestino: form.ciudadDestino,
        puntoSalida: form.puntoSalida,
        puntoLlegada: form.puntoLlegada,
        fechaSalida: new Date(form.fechaSalida).toISOString(),
        asientosTotal: Number(form.asientosTotal),
        precioPorAsiento: Number(form.precioPorAsiento),
        paradas: [
          { ciudad: form.ciudadOrigen, direccion: form.puntoSalida },
          { ciudad: form.ciudadDestino, direccion: form.puntoLlegada },
        ],
      });
      Alert.alert('Viaje publicado', 'Ya está disponible para que los pasajeros lo reserven.');
      navigation.goBack();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo publicar el viaje');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingVehicle) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.center}>
        <Text style={styles.detail}>Necesitas registrar un vehículo antes de publicar un viaje.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Publicar viaje</Text>
      <Text style={styles.subtitle}>Vehículo: {vehicle.marca} {vehicle.modelo} ({vehicle.placa})</Text>

      <TextInput style={styles.input} placeholder="Ciudad de origen" value={form.ciudadOrigen} onChangeText={setField('ciudadOrigen')} />
      <TextInput style={styles.input} placeholder="Ciudad de destino" value={form.ciudadDestino} onChangeText={setField('ciudadDestino')} />
      <TextInput style={styles.input} placeholder="Punto exacto de salida" value={form.puntoSalida} onChangeText={setField('puntoSalida')} />
      <TextInput style={styles.input} placeholder="Punto exacto de llegada" value={form.puntoLlegada} onChangeText={setField('puntoLlegada')} />
      <TextInput
        style={styles.input}
        placeholder="Fecha y hora de salida (2026-08-01T14:00:00)"
        value={form.fechaSalida}
        onChangeText={setField('fechaSalida')}
      />
      <TextInput style={styles.input} placeholder="Asientos disponibles" keyboardType="number-pad" value={form.asientosTotal} onChangeText={setField('asientosTotal')} />
      <TextInput style={styles.input} placeholder="Precio por asiento (USD)" keyboardType="decimal-pad" value={form.precioPorAsiento} onChangeText={setField('precioPorAsiento')} />

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Publicar</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginBottom: 20 },
  detail: { fontSize: 14, color: '#374151', textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#dc2626', marginBottom: 8 },
});
