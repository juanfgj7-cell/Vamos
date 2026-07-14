import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SearchTripsScreen from '../screens/trips/SearchTripsScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';
import RatingScreen from '../screens/ratings/RatingScreen';

export type SearchStackParamList = {
  SearchTrips: undefined;
  TripDetail: { tripId: string };
  Rating: { bookingId: string; counterpartName: string };
};

const Stack = createNativeStackNavigator<SearchStackParamList>();

export default function SearchStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SearchTrips" component={SearchTripsScreen} options={{ title: 'Buscar viajes' }} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Detalle del viaje' }} />
      <Stack.Screen name="Rating" component={RatingScreen} options={{ title: 'Calificar' }} />
    </Stack.Navigator>
  );
}
