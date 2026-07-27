export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string | null;
  role: 'USER' | 'ADMIN';
  status: 'PENDING_EMAIL' | 'PENDING_PHONE' | 'ACTIVE' | 'SUSPENDED' | 'BANNED' | 'DELETED';
  emailVerified: boolean;
  phoneVerified: boolean;
  canDrive: boolean;
  driverVerified: boolean;
  vehicleRegistered: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
}

export type VehicleTipo = 'SEDAN' | 'SUV' | 'PICKUP' | 'HATCHBACK' | 'VAN' | 'MINIBUS' | 'OTRO';

export interface Vehicle {
  id: string;
  userId: string;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  placa: string;
  tipo: VehicleTipo;
  capacidadPasajeros: number;
  foto: string | null;
}

export type TripStatus = 'PUBLICADO' | 'COMPLETO' | 'EN_CURSO' | 'FINALIZADO' | 'CANCELADO';

export interface TripStop {
  id: string;
  tripId: string;
  orden: number;
  ciudad: string;
  direccion: string;
  lat: number | null;
  lng: number | null;
  horaEstimada: string | null;
  precioDesdeOrigen: number | null;
}

export interface Trip {
  id: string;
  driverId: string;
  vehicleId: string;
  ciudadOrigen: string;
  ciudadDestino: string;
  puntoSalida: string;
  puntoLlegada: string;
  latOrigen: number | null;
  lngOrigen: number | null;
  latDestino: number | null;
  lngDestino: number | null;
  fechaSalida: string;
  horaEstimadaLlegada: string | null;
  asientosTotal: number;
  asientosDisponibles: number;
  precioPorAsiento: number;
  moneda: string;
  estado: TripStatus;
  driver: UserSummary;
  vehicle: Pick<Vehicle, 'id' | 'marca' | 'modelo' | 'tipo' | 'capacidadPasajeros' | 'foto'>;
  paradas: TripStop[];
  _count?: { bookings: number };
}

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface Booking {
  id: string;
  tripId: string;
  passengerId: string;
  asientos: number;
  precioPorAsiento: number;
  comisionPlataforma: number;
  montoNeto: number;
  totalPagado: number;
  estado: BookingStatus;
  createdAt: string;
  passenger: UserSummary & { phone?: string };
  trip: {
    id: string;
    ciudadOrigen: string;
    ciudadDestino: string;
    fechaSalida: string;
    estado: TripStatus;
    precioPorAsiento: number;
    driver: UserSummary;
  };
}

export interface TripListResponse {
  success: boolean;
  data: Trip[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface PassengerEntry {
  id: string;
  asientos: number;
  estado: BookingStatus;
  passenger: UserSummary & { phone?: string };
  paradaOrigen: { ciudad: string; orden: number } | null;
  paradaDestino: { ciudad: string; orden: number } | null;
}

export interface PassengerGroups {
  aceptados: PassengerEntry[];
  pendientes: PassengerEntry[];
  rechazados: PassengerEntry[];
  cancelados: PassengerEntry[];
  completados: PassengerEntry[];
}

export type PaymentStatus = 'PENDIENTE' | 'PAGADO' | 'FALLIDO' | 'REEMBOLSADO';
export type PaymentMethod = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

export interface Payment {
  id: string;
  bookingId: string;
  monto: number;
  metodo: PaymentMethod;
  estado: PaymentStatus;
  createdAt: string;
  booking: {
    id: string;
    passenger: UserSummary;
    trip: {
      id: string;
      ciudadOrigen: string;
      ciudadDestino: string;
      fechaSalida: string;
      driver: UserSummary;
    };
  };
}

export interface Rating {
  id: string;
  bookingId: string;
  raterId: string;
  ratedId: string;
  puntuacion: number;
  comentario: string | null;
  createdAt: string;
  rater: UserSummary;
  rated: UserSummary;
}

export interface RatingSummary {
  ratings: Rating[];
  resumen: { promedio: number | null; total: number };
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  contenido: string;
  createdAt: string;
  sender: UserSummary;
}
