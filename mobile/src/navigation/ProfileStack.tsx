import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '../screens/profile/ProfileScreen';
import VehicleRegisterScreen from '../screens/vehicle/VehicleRegisterScreen';

export type ProfileStackParamList = {
  Profile: undefined;
  VehicleRegister: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
      <Stack.Screen name="VehicleRegister" component={VehicleRegisterScreen} options={{ title: 'Registrar vehículo' }} />
    </Stack.Navigator>
  );
}
