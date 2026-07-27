import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyTripsScreen from '../screens/trips/MyTripsScreen';
import PublishTripScreen from '../screens/trips/PublishTripScreen';
import TripDetailScreen from '../screens/trips/TripDetailScreen';
import TripMapScreen from '../screens/trips/TripMapScreen';
import RatingScreen from '../screens/ratings/RatingScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import CancelBookingScreen from '../screens/bookings/CancelBookingScreen';

export type MyTripsStackParamList = {
  MyTrips: undefined;
  PublishTrip: undefined;
  TripDetail: { tripId: string };
  TripMap: { tripId: string };
  Rating: { bookingId: string; counterpartName: string };
  Chat: { bookingId: string; counterpartName: string };
  CancelBooking: { bookingId: string };
};

const Stack = createNativeStackNavigator<MyTripsStackParamList>();

export default function MyTripsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyTrips" component={MyTripsScreen} options={{ title: 'Mis viajes' }} />
      <Stack.Screen name="PublishTrip" component={PublishTripScreen} options={{ title: 'Publicar viaje' }} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Detalle del viaje' }} />
      <Stack.Screen name="TripMap" component={TripMapScreen} options={{ title: 'Mapa en vivo' }} />
      <Stack.Screen name="Rating" component={RatingScreen} options={{ title: 'Calificar' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
      <Stack.Screen name="CancelBooking" component={CancelBookingScreen} options={{ title: 'Cancelar reserva' }} />
    </Stack.Navigator>
  );
}
