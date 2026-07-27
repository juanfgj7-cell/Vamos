import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { LegalSection, LEGAL_INFO } from '../../legal/content';

interface Props {
  title: string;
  sections: LegalSection[];
}

export default function LegalDocumentScreen({ title, sections }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.updated}>Última actualización: {LEGAL_INFO.ultimaActualizacion}</Text>

      {sections.map((section) => (
        <React.Fragment key={section.heading}>
          <Text style={styles.heading}>{section.heading}</Text>
          <Text style={styles.body}>{section.body}</Text>
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 4 },
  updated: { fontSize: 12, color: '#9ca3af', marginBottom: 20 },
  heading: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 16, marginBottom: 6 },
  body: { fontSize: 14, color: '#374151', lineHeight: 21 },
});
