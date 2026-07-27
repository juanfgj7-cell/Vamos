import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { uploadsApi, Upload, UploadType, UploadStatus } from '../../api/uploads.api';

const REQUIRED_DOCS: { type: Exclude<UploadType, 'AVATAR'>; label: string; hint: string }[] = [
  { type: 'ID_DOCUMENT', label: 'Cédula de identidad', hint: 'Foto legible del documento, ambos lados si aplica' },
  { type: 'DRIVER_LICENSE', label: 'Licencia de conducir', hint: 'Necesaria para publicar viajes como conductor' },
  { type: 'VEHICLE_REGISTRATION', label: 'Matrícula del vehículo', hint: 'Documento de propiedad del vehículo' },
  { type: 'VEHICLE_INSURANCE', label: 'Seguro del vehículo (SOAT)', hint: 'Póliza vigente' },
];

const STATUS_LABEL: Record<UploadStatus, string> = {
  PENDING: 'En revisión',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado — vuelve a subirlo',
};

const STATUS_COLOR: Record<UploadStatus, string> = {
  PENDING: '#f59e0b',
  APPROVED: '#059669',
  REJECTED: '#dc2626',
};

export default function DocumentsScreen() {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyType, setBusyType] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await uploadsApi.myUploads();
      setUploads(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const pickAndUpload = async (type: Exclude<UploadType, 'AVATAR'>, fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permiso requerido', fromCamera ? 'Activa el permiso de cámara para tomar la foto.' : 'Activa el permiso de galería para elegir la foto.');
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, mediaTypes: ['images'] });

    if (result.canceled || !result.assets?.[0]) return;

    setBusyType(type);
    try {
      await uploadsApi.uploadDocument(type, result.assets[0].uri);
      Alert.alert('Documento enviado', 'Quedó en revisión. Te avisamos cuando sea aprobado.');
      await load();
    } catch (err: any) {
      Alert.alert('No se pudo subir', err?.response?.data?.message ?? 'Intenta de nuevo');
    } finally {
      setBusyType(null);
    }
  };

  const confirmSource = (type: Exclude<UploadType, 'AVATAR'>) => {
    Alert.alert('Subir documento', '¿Cómo quieres agregarlo?', [
      { text: 'Tomar foto', onPress: () => pickAndUpload(type, true) },
      { text: 'Elegir de galería', onPress: () => pickAndUpload(type, false) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Verificación de documentos</Text>
      <Text style={styles.subtitle}>
        Sube estos documentos para activar tu verificación de conductor. Un administrador los revisa manualmente.
      </Text>

      {REQUIRED_DOCS.map((doc) => {
        const current = uploads.find((u) => u.type === doc.type);
        return (
          <View key={doc.type} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.docLabel}>{doc.label}</Text>
              {current && (
                <Text style={[styles.statusBadge, { color: STATUS_COLOR[current.status] }]}>
                  {STATUS_LABEL[current.status]}
                </Text>
              )}
            </View>
            <Text style={styles.docHint}>{doc.hint}</Text>
            <TouchableOpacity
              style={[styles.button, current?.status === 'APPROVED' && styles.buttonSecondary]}
              onPress={() => confirmSource(doc.type)}
              disabled={busyType === doc.type}
            >
              {busyType === doc.type ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.buttonText}>{current ? 'Volver a subir' : 'Subir documento'}</Text>
              )}
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginTop: 4, marginBottom: 20 },
  card: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 14, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  docLabel: { fontSize: 15, fontWeight: '700', color: '#111827' },
  statusBadge: { fontSize: 12, fontWeight: '700' },
  docHint: { fontSize: 12, color: '#6b7280', marginTop: 2, marginBottom: 10 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  buttonSecondary: { backgroundColor: '#6b7280' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
