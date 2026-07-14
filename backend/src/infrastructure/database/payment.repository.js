const prisma = require('./prisma.client');

const PAYMENT_INCLUDE = {
  booking: {
    include: {
      passenger: { select: { id: true, firstName: true, lastName: true, avatar: true } },
      trip: {
        select: {
          id: true, ciudadOrigen: true, ciudadDestino: true, fechaSalida: true,
          driver: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        },
      },
    },
  },
};

const create = (data) => prisma.payment.create({ data, include: PAYMENT_INCLUDE });

const findById = (id) => prisma.payment.findUnique({ where: { id }, include: PAYMENT_INCLUDE });

const findByBooking = (bookingId) =>
  prisma.payment.findUnique({ where: { bookingId }, include: PAYMENT_INCLUDE });

const update = (id, data) => prisma.payment.update({ where: { id }, data, include: PAYMENT_INCLUDE });

// Pagos donde el usuario es el pasajero (lo que ha pagado)
const findByPassenger = (passengerId) =>
  prisma.payment.findMany({
    where:   { booking: { passengerId } },
    include: PAYMENT_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

// Pagos donde el usuario es el conductor del viaje (lo que ha recibido)
const findByDriver = (driverId) =>
  prisma.payment.findMany({
    where:   { booking: { trip: { driverId } } },
    include: PAYMENT_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

module.exports = { create, findById, findByBooking, update, findByPassenger, findByDriver };
