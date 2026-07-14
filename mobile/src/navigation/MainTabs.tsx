import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import SearchStack from './SearchStack';
import MyTripsStack from './MyTripsStack';
import ProfileStack from './ProfileStack';
import PaymentsScreen from '../screens/payments/PaymentsScreen';

export type MainTabsParamList = {
  BuscarTab: undefined;
  MisViajesTab: undefined;
  PagosTab: undefined;
  PerfilTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="BuscarTab" component={SearchStack} options={{ title: 'Buscar' }} />
      <Tab.Screen name="MisViajesTab" component={MyTripsStack} options={{ title: 'Mis viajes' }} />
      <Tab.Screen name="PagosTab" component={PaymentsScreen} options={{ title: 'Pagos', headerShown: true }} />
      <Tab.Screen name="PerfilTab" component={ProfileStack} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
