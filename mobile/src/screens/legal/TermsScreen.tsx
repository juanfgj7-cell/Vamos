import React from 'react';
import LegalDocumentScreen from './LegalDocumentScreen';
import { TERMS_SECTIONS } from '../../legal/content';

export default function TermsScreen() {
  return <LegalDocumentScreen title="Términos de servicio" sections={TERMS_SECTIONS} />;
}
