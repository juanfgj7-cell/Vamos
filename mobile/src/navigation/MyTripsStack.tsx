import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyTripsScreen from '../screens/trips/MyTripsScreen';
import PublishTripScreen from '../screens/trips/PublishTripScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';
import RatingScreen from '../screens/ratings/RatingScreen';

export type MyTripsStackParamList = {
  MyTrips: undefined;
  PublishTrip: undefined;
  TripDetail: { tripId: string };
  Rating: { bookingId: string; counterpartName: string };
};

const Stack = createNativeStackNavigator<MyTripsStackParamList>();

export default function MyTripsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyTrips" component={MyTripsScreen} options={{ title: 'Mis viajes' }} />
      <Stack.Screen name="PublishTrip" component={PublishTripScreen} options={{ title: 'Publicar viaje' }} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Detalle del viaje' }} />
      <Stack.Screen name="Rating" component={RatingScreen} options={{ title: 'Calificar' }} />
    </Stack.Navigator>
  );
}
