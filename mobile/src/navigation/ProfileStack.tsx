import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '../screens/profile/ProfileScreen';
import VehicleRegisterScreen from '../screens/vehicle/VehicleRegisterScreen';
import DocumentsScreen from '../screens/documents/DocumentsScreen';
import TermsScreen from '../screens/legal/TermsScreen';
import PrivacyScreen from '../screens/legal/PrivacyScreen';

export type ProfileStackParamList = {
  Profile: undefined;
  VehicleRegister: undefined;
  Documents: undefined;
  Terms: undefined;
  Privacy: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
      <Stack.Screen name="VehicleRegister" component={VehicleRegisterScreen} options={{ title: 'Registrar vehículo' }} />
      <Stack.Screen name="Documents" component={DocumentsScreen} options={{ title: 'Verificación de documentos' }} />
      <Stack.Screen name="Terms" component={TermsScreen} options={{ title: 'Términos de servicio' }} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} options={{ title: 'Política de privacidad' }} />
    </Stack.Navigator>
  );
}
