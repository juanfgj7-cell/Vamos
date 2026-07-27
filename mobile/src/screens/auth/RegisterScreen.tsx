import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    identificacion: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await register({ ...form, acceptTerms });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo completar el registro');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>

      <TextInput style={styles.input} placeholder="Nombres" value={form.firstName} onChangeText={setField('firstName')} />
      <TextInput style={styles.input} placeholder="Apellidos" value={form.lastName} onChangeText={setField('lastName')} />
      <TextInput style={styles.input} placeholder="Cédula" value={form.identificacion} onChangeText={setField('identificacion')} keyboardType="number-pad" />
      <TextInput style={styles.input} placeholder="Correo electrónico" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={setField('email')} />
      <TextInput style={styles.input} placeholder="Teléfono" keyboardType="phone-pad" value={form.phone} onChangeText={setField('phone')} />
      <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry value={form.password} onChangeText={setField('password')} />
      <TextInput style={styles.input} placeholder="Confirmar contraseña" secureTextEntry value={form.confirmPassword} onChangeText={setField('confirmPassword')} />

      <TouchableOpacity style={styles.checkboxRow} onPress={() => setAcceptTerms((v) => !v)}>
        <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
          {acceptTerms && <Text style={styles.checkboxMark}>✓</Text>}
        </View>
        <Text style={styles.checkboxLabel}>
          Acepto los{' '}
          <Text style={styles.checkboxLink} onPress={() => navigation.navigate('Terms')}>
            Términos de servicio
          </Text>{' '}
          y la{' '}
          <Text style={styles.checkboxLink} onPress={() => navigation.navigate('Privacy')}>
            Política de privacidad
          </Text>
        </Text>
      </TouchableOpacity>

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting || !acceptTerms}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrarme</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>¿Ya tienes cuenta? Ingresa</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#dc2626', marginBottom: 8 },
  link: { color: '#2563eb', textAlign: 'center', marginTop: 20, marginBottom: 20 },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 10 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  checkboxMark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  checkboxLabel: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 19 },
  checkboxLink: { color: '#2563eb', fontWeight: '600' },
});
