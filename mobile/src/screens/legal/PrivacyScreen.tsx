import React from 'react';
import LegalDocumentScreen from './LegalDocumentScreen';
import { PRIVACY_SECTIONS } from '../../legal/content';

export default function PrivacyScreen() {
  return <LegalDocumentScreen title="Política de privacidad" sections={PRIVACY_SECTIONS} />;
}
