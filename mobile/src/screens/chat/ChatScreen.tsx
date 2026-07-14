import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { messagesApi } from '../../api/messages.api';
import { connectSocket } from '../../realtime/socket';
import { useAuth } from '../../context/AuthContext';
import { Message } from '../../types';

// Se usa desde SearchStack y MyTripsStack, ambos declaran la misma ruta
// 'Chat' con { bookingId: string; counterpartName: string }.
type Props = {
  route: { params: { bookingId: string; counterpartName: string } };
};

export default function ChatScreen({ route }: Props) {
  const { bookingId, counterpartName } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    let active = true;
    let handler: ((msg: Message) => void) | null = null;

    const setup = async () => {
      try {
        const history = await messagesApi.getByBooking(bookingId);
        if (active) setMessages(history);
      } finally {
        if (active) setLoading(false);
      }

      const socket = await connectSocket();
      handler = (msg: Message) => {
        if (msg.bookingId === bookingId) {
          setMessages((prev) => [...prev, msg]);
        }
      };
      socket?.on('chat:message', handler);
    };
    setup();

    return () => {
      active = false;
      if (handler) {
        connectSocket().then((socket) => socket?.off('chat:message', handler!));
      }
    };
  }, [bookingId]);

  const onSend = useCallback(async () => {
    const contenido = text.trim();
    if (!contenido) return;
    setSending(true);
    setText('');
    try {
      const socket = await connectSocket();
      if (!socket) throw new Error('No hay conexión en tiempo real');
      socket.timeout(5000).emit('chat:send', { bookingId, contenido }, (err: unknown, response: { success: boolean; data?: Message; message?: string }) => {
        setSending(false);
        if (err || !response?.success) {
          Alert.alert('No se pudo enviar', response?.message ?? 'Intenta de nuevo');
          return;
        }
        if (response.data) setMessages((prev) => [...prev, response.data as Message]);
      });
    } catch (err: any) {
      setSending(false);
      Alert.alert('No se pudo enviar', err?.message ?? 'Intenta de nuevo');
    }
  }, [bookingId, text]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.header}>{counterpartName}</Text>
      <FlatList
        ref={listRef}
        style={styles.list}
        data={messages}
        keyExtractor={(item) => item.id}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const mine = item.senderId === user?.id;
          return (
            <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
              <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{item.contenido}</Text>
              <Text style={[styles.bubbleTime, mine && styles.bubbleTimeMine]}>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Aún no hay mensajes. ¡Escribe el primero!</Text>}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          value={text}
          onChangeText={setText}
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={onSend} disabled={sending || !text.trim()}>
          {sending ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.sendButtonText}>Enviar</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 15, fontWeight: '700', color: '#111827', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  list: { flex: 1, padding: 12 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
  bubble: { borderRadius: 10, padding: 10, marginBottom: 8, maxWidth: '80%' },
  bubbleMine: { backgroundColor: '#2563eb', alignSelf: 'flex-end' },
  bubbleTheirs: { backgroundColor: '#f3f4f6', alignSelf: 'flex-start' },
  bubbleText: { color: '#111827', fontSize: 15 },
  bubbleTextMine: { color: '#fff' },
  bubbleTime: { fontSize: 10, color: '#9ca3af', marginTop: 4, textAlign: 'right' },
  bubbleTimeMine: { color: '#dbeafe' },
  inputRow: { flexDirection: 'row', padding: 8, borderTopWidth: 1, borderTopColor: '#e5e7eb', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15, maxHeight: 100 },
  sendButton: { backgroundColor: '#2563eb', borderRadius: 20, paddingHorizontal: 16, justifyContent: 'center' },
  sendButtonText: { color: '#fff', fontWeight: '600' },
});
