const prisma = require('./prisma.client');

const getDashboardStats = async () => {
  const [
    totalUsers,
    totalDrivers,
    totalTrips,
    tripsActivos,
    totalBookings,
    bookingsCompletados,
    pendingUploads,
    revenue,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, canDrive: true } }),
    prisma.trip.count({ where: { deletedAt: null } }),
    prisma.trip.count({ where: { deletedAt: null, estado: { in: ['PUBLICADO', 'COMPLETO', 'EN_CURSO'] } } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { estado: 'COMPLETED' } }),
    prisma.upload.count({ where: { status: 'PENDING' } }),
    prisma.payment.aggregate({ where: { estado: 'PAGADO' }, _sum: { monto: true } }),
  ]);

  // comisionPlataforma no vive en Payment sino en Booking; se calcula aparte
  const comision = await prisma.booking.aggregate({
    where: { payment: { estado: 'PAGADO' } },
    _sum: { comisionPlataforma: true },
  });

  return {
    totalUsers,
    totalDrivers,
    totalTrips,
    tripsActivos,
    totalBookings,
    bookingsCompletados,
    pendingUploads,
    ingresosPagados: revenue._sum.monto || 0,
    comisionPlataforma: comision._sum.comisionPlataforma || 0,
  };
};

module.exports = { getDashboardStats };
