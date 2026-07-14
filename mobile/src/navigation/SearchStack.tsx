import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SearchTripsScreen from '../screens/trips/SearchTripsScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';

export type SearchStackParamList = {
  SearchTrips: undefined;
  TripDetail: { tripId: string };
};

const Stack = createNativeStackNavigator<SearchStackParamList>();

export default function SearchStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SearchTrips" component={SearchTripsScreen} options={{ title: 'Buscar viajes' }} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Detalle del viaje' }} />
    </Stack.Navigator>
  );
}
