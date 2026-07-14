const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title:       'VAMOS API',
      version:     '1.0.0',
      description: 'API para la plataforma de carpooling interurbano VAMOS — Ecuador',
      contact: {
        name:  'Equipo VAMOS',
        email: 'api@vamos.ec',
      },
    },
    servers: [
      { url: '/api/v1', description: 'Servidor actual' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type:         'http',
          scheme:       'bearer',
          bearerFormat: 'JWT',
          description:  'Access token JWT. Expira en 15 minutos.',
        },
      },
      schemas: {
        // ── Requests ────────────────────────────
        RegisterRequest: {
          type: 'object',
          required: ['firstName', 'lastName', 'identificacion', 'email', 'phone', 'password', 'confirmPassword'],
          properties: {
            firstName:       { type: 'string', example: 'Juan' },
            lastName:        { type: 'string', example: 'Pérez' },
            identificacion:  { type: 'string', example: '1712345678', description: 'Cédula o número de pasaporte' },
            email:           { type: 'string', format: 'email', example: 'juan@email.com' },
            phone:           { type: 'string', example: '0991234567' },
            password:        { type: 'string', minLength: 8, example: 'MiClave123' },
            confirmPassword: { type: 'string', example: 'MiClave123' },
            avatar:          { type: 'string', format: 'binary', description: 'Foto de perfil (opcional, jpeg/png/webp, máx 5MB)' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email:    { type: 'string', format: 'email', example: 'juan@email.com' },
            password: { type: 'string', example: 'MiClave123' },
          },
        },
        ResetPasswordRequest: {
          type: 'object',
          required: ['token', 'password'],
          properties: {
            token:    { type: 'string' },
            password: { type: 'string', minLength: 8 },
          },
        },

        // ── Entities ─────────────────────────────
        User: {
          type: 'object',
          properties: {
            id:                { type: 'string', format: 'uuid' },
            firstName:         { type: 'string' },
            lastName:          { type: 'string' },
            identificacion:    { type: 'string' },
            email:             { type: 'string', format: 'email' },
            phone:             { type: 'string' },
            avatar:            { type: 'string', nullable: true },
            role:              { type: 'string', enum: ['USER', 'ADMIN'] },
            status:            { type: 'string', enum: ['PENDING_EMAIL', 'PENDING_PHONE', 'ACTIVE', 'SUSPENDED', 'BANNED', 'DELETED'] },
            canDrive:          { type: 'boolean' },
            driverVerified:    { type: 'boolean' },
            vehicleRegistered: { type: 'boolean' },
            emailVerified:     { type: 'boolean' },
            phoneVerified:     { type: 'boolean' },
          },
        },
        Upload: {
          type: 'object',
          properties: {
            id:        { type: 'string', format: 'uuid' },
            userId:    { type: 'string', format: 'uuid' },
            type:      { type: 'string', enum: ['AVATAR', 'ID_DOCUMENT', 'DRIVER_LICENSE', 'VEHICLE_REGISTRATION', 'VEHICLE_INSURANCE'] },
            url:       { type: 'string', example: '/uploads/avatars/abc123.jpg' },
            filename:  { type: 'string' },
            mimeType:  { type: 'string' },
            size:      { type: 'integer', description: 'Tamaño en bytes' },
            status:    { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },

        // ── Vehicle domain ────────────────────────
        Vehicle: {
          type: 'object',
          properties: {
            id:                 { type: 'string', format: 'uuid' },
            userId:             { type: 'string', format: 'uuid' },
            marca:              { type: 'string', example: 'Toyota' },
            modelo:             { type: 'string', example: 'Corolla' },
            anio:               { type: 'integer', example: 2020 },
            color:              { type: 'string', example: 'Blanco' },
            placa:              { type: 'string', example: 'ABC-1234' },
            tipo:               { type: 'string', enum: ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO'] },
            capacidadPasajeros: { type: 'integer', example: 4 },
            foto:               { type: 'string', nullable: true, example: '/uploads/vehicles/abc123.jpg' },
            createdAt:          { type: 'string', format: 'date-time' },
            user: {
              type: 'object',
              description: 'Datos básicos del conductor',
              properties: {
                id:             { type: 'string', format: 'uuid' },
                firstName:      { type: 'string' },
                lastName:       { type: 'string' },
                avatar:         { type: 'string', nullable: true },
                driverVerified: { type: 'boolean' },
              },
            },
          },
        },
        RegisterVehicleRequest: {
          type: 'object',
          required: ['marca', 'modelo', 'anio', 'color', 'placa', 'capacidadPasajeros'],
          properties: {
            marca:              { type: 'string', example: 'Toyota' },
            modelo:             { type: 'string', example: 'Corolla' },
            anio:               { type: 'integer', example: 2020, minimum: 1990 },
            color:              { type: 'string', example: 'Blanco' },
            placa:              { type: 'string', example: 'ABC-1234', description: 'Se convierte a mayúsculas automáticamente' },
            tipo:               { type: 'string', enum: ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO'], default: 'SEDAN' },
            capacidadPasajeros: { type: 'integer', minimum: 1, maximum: 20, example: 4 },
            foto:               { type: 'string', format: 'binary', description: 'Foto del vehículo (jpeg/png/webp, máx 5MB)' },
          },
        },
        UpdateVehicleRequest: {
          type: 'object',
          description: 'Todos los campos son opcionales. Al menos uno es requerido.',
          properties: {
            marca:              { type: 'string' },
            modelo:             { type: 'string' },
            anio:               { type: 'integer', minimum: 1990 },
            color:              { type: 'string' },
            placa:              { type: 'string' },
            tipo:               { type: 'string', enum: ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO'] },
            capacidadPasajeros: { type: 'integer', minimum: 1, maximum: 20 },
            foto:               { type: 'string', format: 'binary' },
          },
        },

        // ── Maps domain ──────────────────────────
        GeoPoint: {
          type: 'object',
          required: ['lat', 'lng'],
          properties: {
            lat: { type: 'number', format: 'float', example: -0.2295 },
            lng: { type: 'number', format: 'float', example: -78.5243 },
          },
        },
        GeocodeResult: {
          type: 'object',
          properties: {
            lat:                 { type: 'number', format: 'float' },
            lng:                 { type: 'number', format: 'float' },
            direccionFormateada: { type: 'string', example: 'Terminal Terrestre Quitumbe, Quito, Ecuador' },
          },
        },
        ReverseGeocodeResult: {
          type: 'object',
          properties: {
            direccion: { type: 'string' },
            ciudad:    { type: 'string', example: 'Quito' },
            pais:      { type: 'string', example: 'Ecuador' },
          },
        },
        AutocompleteResult: {
          type: 'object',
          properties: {
            descripcion: { type: 'string', example: 'Terminal Terrestre de Guayaquil, Guayaquil, Ecuador' },
            placeId:     { type: 'string', nullable: true, description: 'ID del lugar en el proveedor (Google Places, OSM id, etc.)' },
          },
        },
        RouteResult: {
          type: 'object',
          properties: {
            distanciaKm:       { type: 'number', example: 420.5, description: 'Distancia en kilómetros' },
            tiempoEstimadoMin: { type: 'integer', example: 270, description: 'Tiempo estimado de viaje en minutos' },
            polyline:          { type: 'string', description: 'Polilínea codificada (Google Encoded Polyline Format)' },
          },
        },

        // ── Trip domain ──────────────────────────
        TripStop: {
          type: 'object',
          properties: {
            id:                { type: 'string', format: 'uuid' },
            orden:             { type: 'integer', description: 'Posición en la ruta (0 = origen)' },
            ciudad:            { type: 'string' },
            direccion:         { type: 'string' },
            horaEstimada:      { type: 'string', format: 'date-time', nullable: true },
            precioDesdeOrigen: { type: 'number', nullable: true, description: 'Precio explícito desde el origen al tramo' },
          },
        },
        TripConfig: {
          type: 'object',
          properties: {
            equipajePermitido:    { type: 'boolean' },
            permiteMascotas:      { type: 'boolean' },
            permiteFumar:         { type: 'boolean' },
            aireAcondicionado:    { type: 'boolean' },
            musica:               { type: 'boolean' },
            espacioMaletas:       { type: 'boolean' },
            paradasPermitidas:    { type: 'boolean' },
            desvioMaximoKm:       { type: 'integer' },
            comentariosConductor: { type: 'string', nullable: true },
          },
        },
        Trip: {
          type: 'object',
          properties: {
            id:                  { type: 'string', format: 'uuid' },
            ciudadOrigen:        { type: 'string', example: 'Quito' },
            ciudadDestino:       { type: 'string', example: 'Guayaquil' },
            puntoSalida:         { type: 'string' },
            puntoLlegada:        { type: 'string' },
            fechaSalida:         { type: 'string', format: 'date-time' },
            horaEstimadaLlegada: { type: 'string', format: 'date-time', nullable: true },
            asientosTotal:       { type: 'integer' },
            asientosDisponibles: { type: 'integer' },
            precioPorAsiento:    { type: 'number' },
            moneda:              { type: 'string', example: 'USD' },
            tipoViaje:           { type: 'string', enum: ['IDA', 'IDA_Y_VUELTA'] },
            estado:              { type: 'string', enum: ['PUBLICADO', 'COMPLETO', 'EN_CURSO', 'FINALIZADO', 'CANCELADO'] },
            latOrigen:           { type: 'number', nullable: true },
            lngOrigen:           { type: 'number', nullable: true },
            latDestino:          { type: 'number', nullable: true },
            lngDestino:          { type: 'number', nullable: true },
            distanciaKm:         { type: 'number', nullable: true, description: 'Distancia en km calculada por el servicio de mapas' },
            tiempoEstimadoMin:   { type: 'integer', nullable: true, description: 'Tiempo estimado de viaje en minutos' },
            polyline:            { type: 'string', nullable: true, description: 'Polilínea codificada de la ruta completa' },
            paradas:             { type: 'array', items: { $ref: '#/components/schemas/TripStop' } },
            config:              { $ref: '#/components/schemas/TripConfig' },
            createdAt:           { type: 'string', format: 'date-time' },
          },
        },
        PublishTripRequest: {
          type: 'object',
          required: ['vehicleId', 'ciudadOrigen', 'ciudadDestino', 'puntoSalida', 'puntoLlegada', 'fechaSalida', 'asientosTotal', 'precioPorAsiento', 'paradas'],
          properties: {
            vehicleId:           { type: 'string', format: 'uuid' },
            ciudadOrigen:        { type: 'string', example: 'Quito' },
            ciudadDestino:       { type: 'string', example: 'Guayaquil' },
            puntoSalida:         { type: 'string', example: 'Terminal Quitumbe' },
            puntoLlegada:        { type: 'string', example: 'Terminal Terrestre de Guayaquil' },
            fechaSalida:         { type: 'string', format: 'date-time' },
            horaEstimadaLlegada: { type: 'string', format: 'date-time' },
            asientosTotal:       { type: 'integer', minimum: 1, maximum: 20 },
            precioPorAsiento:    { type: 'number', minimum: 0.5 },
            tipoViaje:           { type: 'string', enum: ['IDA', 'IDA_Y_VUELTA'], default: 'IDA' },
            paradas:             { type: 'array', minItems: 2, items: { $ref: '#/components/schemas/TripStop' } },
            config:              { $ref: '#/components/schemas/TripConfig' },
          },
        },
        Booking: {
          type: 'object',
          properties: {
            id:                { type: 'string', format: 'uuid' },
            tripId:            { type: 'string', format: 'uuid' },
            passengerId:       { type: 'string', format: 'uuid' },
            asientos:          { type: 'integer' },
            precioPorAsiento:  { type: 'number' },
            comisionPlataforma: { type: 'number', description: 'Comisión 10% de la plataforma' },
            montoNeto:         { type: 'number', description: 'Lo que recibe el conductor' },
            totalPagado:       { type: 'number', description: 'Lo que paga el pasajero' },
            estado:            { type: 'string', enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'] },
            createdAt:         { type: 'string', format: 'date-time' },
          },
        },
        CreateBookingRequest: {
          type: 'object',
          required: ['tripId'],
          properties: {
            tripId:          { type: 'string', format: 'uuid' },
            asientos:        { type: 'integer', minimum: 1, maximum: 8, default: 1 },
            paradaOrigenId:  { type: 'string', format: 'uuid', description: 'Para reserva de tramo parcial' },
            paradaDestinoId: { type: 'string', format: 'uuid', description: 'Para reserva de tramo parcial' },
          },
        },
        Cancellation: {
          type: 'object',
          properties: {
            id:           { type: 'string', format: 'uuid' },
            motivo:       { type: 'string' },
            descripcion:  { type: 'string', nullable: true },
            penalizacion: { type: 'number' },
            fecha:        { type: 'string', format: 'date-time' },
          },
        },

        // ── Responses ────────────────────────────
        AuthResponse: {
          type: 'object',
          properties: {
            success:      { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                user:         { $ref: '#/components/schemas/User' },
                accessToken:  { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
      responses: {
        ValidationError: {
          description: 'Error de validación en los datos enviados',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { success: false, message: 'El correo electrónico es inválido' },
            },
          },
        },
        Unauthorized: {
          description: 'Token inválido, expirado o ausente',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { success: false, message: 'No autorizado. Token requerido.' },
            },
          },
        },
        Forbidden: {
          description: 'Sin permiso para realizar esta acción',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { success: false, message: 'No tienes permiso para realizar esta acción' },
            },
          },
        },
        Conflict: {
          description: 'Conflicto: el recurso ya existe',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { success: false, message: 'El correo ya está registrado' },
            },
          },
        },
      },
    },
  },
  apis: ['./src/interfaces/http/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
