import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { vehiclesApi } from '../../api/vehicles.api';
import { VehicleTipo } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from '../../navigation/ProfileStack';

type Props = NativeStackScreenProps<ProfileStackParamList, 'VehicleRegister'>;

const TIPOS: VehicleTipo[] = ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO'];

export default function VehicleRegisterScreen({ navigation }: Props) {
  const [form, setForm] = useState({
    marca: '',
    modelo: '',
    anio: '',
    color: '',
    placa: '',
    capacidadPasajeros: '',
  });
  const [tipo, setTipo] = useState<VehicleTipo>('SEDAN');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await vehiclesApi.register({
        marca: form.marca,
        modelo: form.modelo,
        anio: Number(form.anio),
        color: form.color,
        placa: form.placa,
        tipo,
        capacidadPasajeros: Number(form.capacidadPasajeros),
      });
      Alert.alert('Vehículo registrado', 'Ya puedes publicar viajes como conductor.');
      navigation.goBack();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo registrar el vehículo');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Registrar vehículo</Text>
      <Text style={styles.subtitle}>Necesario para poder publicar viajes como conductor</Text>

      <TextInput style={styles.input} placeholder="Marca (ej. Toyota)" value={form.marca} onChangeText={setField('marca')} />
      <TextInput style={styles.input} placeholder="Modelo (ej. Corolla)" value={form.modelo} onChangeText={setField('modelo')} />
      <TextInput style={styles.input} placeholder="Año" keyboardType="number-pad" value={form.anio} onChangeText={setField('anio')} />
      <TextInput style={styles.input} placeholder="Color" value={form.color} onChangeText={setField('color')} />
      <TextInput style={styles.input} placeholder="Placa" autoCapitalize="characters" value={form.placa} onChangeText={setField('placa')} />
      <TextInput style={styles.input} placeholder="Capacidad de pasajeros" keyboardType="number-pad" value={form.capacidadPasajeros} onChangeText={setField('capacidadPasajeros')} />

      <Text style={styles.label}>Tipo de vehículo</Text>
      <View style={styles.tipoRow}>
        {TIPOS.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tipoChip, tipo === t && styles.tipoChipActive]}
            onPress={() => setTipo(t)}
          >
            <Text style={[styles.tipoChipText, tipo === t && styles.tipoChipTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrar</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  tipoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tipoChip: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  tipoChipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  tipoChipText: { color: '#374151', fontSize: 13 },
  tipoChipTextActive: { color: '#fff' },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#dc2626', marginBottom: 8 },
});
