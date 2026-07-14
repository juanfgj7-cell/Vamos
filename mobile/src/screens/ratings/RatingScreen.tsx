import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ratingsApi } from '../../api/ratings.api';
import { useAuth } from '../../context/AuthContext';

// Se usa desde SearchStack y MyTripsStack, ambos declaran la misma ruta
// 'Rating' con { bookingId: string; counterpartName: string }.
type Props = {
  route: { params: { bookingId: string; counterpartName: string } };
  navigation: { goBack: () => void };
};

const ESTRELLAS = [1, 2, 3, 4, 5];

export default function RatingScreen({ route, navigation }: Props) {
  const { bookingId, counterpartName } = route.params;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [alreadyRated, setAlreadyRated] = useState<{ puntuacion: number; comentario: string | null } | null>(null);
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const ratings = await ratingsApi.getByBooking(bookingId);
      const mine = ratings.find((r) => r.raterId === user?.id);
      setAlreadyRated(mine ? { puntuacion: mine.puntuacion, comentario: mine.comentario } : null);
    } finally {
      setLoading(false);
    }
  }, [bookingId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      await ratingsApi.create(bookingId, puntuacion, comentario.trim() || undefined);
      Alert.alert('¡Gracias!', 'Tu calificación fue registrada.');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('No se pudo calificar', err?.response?.data?.message ?? 'Intenta de nuevo');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (alreadyRated) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Ya calificaste a {counterpartName}</Text>
        <Text style={styles.stars}>{'⭐'.repeat(alreadyRated.puntuacion)}</Text>
        {!!alreadyRated.comentario && <Text style={styles.detail}>"{alreadyRated.comentario}"</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Califica a {counterpartName}</Text>

      <View style={styles.starsRow}>
        {ESTRELLAS.map((n) => (
          <TouchableOpacity key={n} onPress={() => setPuntuacion(n)}>
            <Text style={[styles.star, n <= puntuacion && styles.starActive]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Comentario (opcional)"
        value={comentario}
        onChangeText={setComentario}
        multiline
      />

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar calificación</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 20, textAlign: 'center' },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  star: { fontSize: 40, color: '#d1d5db' },
  starActive: { color: '#f59e0b' },
  stars: { fontSize: 32, textAlign: 'center', marginBottom: 12 },
  detail: { fontSize: 14, color: '#6b7280', textAlign: 'center', fontStyle: 'italic' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 16, minHeight: 80, textAlignVertical: 'top' },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
