-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('PENDING_EMAIL', 'PENDING_PHONE', 'ACTIVE', 'SUSPENDED', 'BANNED', 'DELETED');

-- CreateEnum
CREATE TYPE "TipoVehiculo" AS ENUM ('SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO');

-- CreateEnum
CREATE TYPE "TripType" AS ENUM ('IDA', 'IDA_Y_VUELTA');

-- CreateEnum
CREATE TYPE "TripEventType" AS ENUM ('PUBLICADO', 'MODIFICADO', 'EN_CURSO', 'FINALIZADO', 'CANCELADO', 'PASAJERO_SOLICITADO', 'PASAJERO_ACEPTADO', 'PASAJERO_RECHAZADO', 'PASAJERO_CANCELADO');

-- CreateEnum
CREATE TYPE "UploadType" AS ENUM ('AVATAR', 'ID_DOCUMENT', 'DRIVER_LICENSE', 'VEHICLE_REGISTRATION', 'VEHICLE_INSURANCE');

-- CreateEnum
CREATE TYPE "UploadStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('REGISTER', 'LOGIN', 'LOGOUT', 'PASSWORD_CHANGE', 'PROFILE_UPDATE', 'VEHICLE_REGISTER', 'TRIP_PUBLISH', 'TRIP_BOOK', 'TRIP_CANCEL', 'PAYMENT');

-- AlterEnum
BEGIN;
CREATE TYPE "BookingStatus_new" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED');
ALTER TABLE "public"."Booking" ALTER COLUMN "estado" DROP DEFAULT;
ALTER TABLE "Booking" ALTER COLUMN "estado" TYPE "BookingStatus_new" USING ("estado"::text::"BookingStatus_new");
ALTER TYPE "BookingStatus" RENAME TO "BookingStatus_old";
ALTER TYPE "BookingStatus_new" RENAME TO "BookingStatus";
DROP TYPE "public"."BookingStatus_old";
ALTER TABLE "Booking" ALTER COLUMN "estado" SET DEFAULT 'PENDING';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('USER', 'ADMIN');
ALTER TABLE "public"."User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TripStatus_new" AS ENUM ('PUBLICADO', 'COMPLETO', 'EN_CURSO', 'FINALIZADO', 'CANCELADO');
ALTER TABLE "public"."Trip" ALTER COLUMN "estado" DROP DEFAULT;
ALTER TABLE "Trip" ALTER COLUMN "estado" TYPE "TripStatus_new" USING ("estado"::text::"TripStatus_new");
ALTER TYPE "TripStatus" RENAME TO "TripStatus_old";
ALTER TYPE "TripStatus_new" RENAME TO "TripStatus";
DROP TYPE "public"."TripStatus_old";
ALTER TABLE "Trip" ALTER COLUMN "estado" SET DEFAULT 'PUBLICADO';
COMMIT;

-- DropIndex
DROP INDEX "Rating_bookingId_key";

-- DropIndex
DROP INDEX "User_cedula_key";

-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "total",
ADD COLUMN     "comisionPlataforma" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "montoNeto" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "paradaDestinoId" TEXT,
ADD COLUMN     "paradaOrigenId" TEXT,
ADD COLUMN     "precioPorAsiento" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "totalPagado" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "estado" SET DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Trip" DROP COLUMN "descripcion",
DROP COLUMN "destino",
DROP COLUMN "origen",
ADD COLUMN     "ciudadDestino" TEXT NOT NULL,
ADD COLUMN     "ciudadOrigen" TEXT NOT NULL,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "distanciaKm" DOUBLE PRECISION,
ADD COLUMN     "horaEstimadaLlegada" TIMESTAMP(3),
ADD COLUMN     "latDestino" DOUBLE PRECISION,
ADD COLUMN     "latOrigen" DOUBLE PRECISION,
ADD COLUMN     "lngDestino" DOUBLE PRECISION,
ADD COLUMN     "lngOrigen" DOUBLE PRECISION,
ADD COLUMN     "moneda" TEXT NOT NULL DEFAULT 'USD',
ADD COLUMN     "polyline" TEXT,
ADD COLUMN     "puntoLlegada" TEXT NOT NULL,
ADD COLUMN     "puntoSalida" TEXT NOT NULL,
ADD COLUMN     "tiempoEstimadoMin" INTEGER,
ADD COLUMN     "tipoViaje" "TripType" NOT NULL DEFAULT 'IDA',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "estado" SET DEFAULT 'PUBLICADO';

-- AlterTable
ALTER TABLE "User" DROP COLUMN "cedula",
ADD COLUMN     "canDrive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "driverVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "identificacion" TEXT NOT NULL,
ADD COLUMN     "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "UserStatus" NOT NULL DEFAULT 'PENDING_EMAIL',
ADD COLUMN     "vehicleRegistered" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Vehicle" DROP COLUMN "asientos",
ADD COLUMN     "capacidadPasajeros" INTEGER NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "tipo" "TipoVehiculo" NOT NULL DEFAULT 'SEDAN',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "Upload" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "UploadType" NOT NULL,
    "url" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "status" "UploadStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Upload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" "AuditAction" NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "device" TEXT,
    "os" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripConfig" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "equipajePermitido" BOOLEAN NOT NULL DEFAULT true,
    "permiteMascotas" BOOLEAN NOT NULL DEFAULT false,
    "permiteFumar" BOOLEAN NOT NULL DEFAULT false,
    "aireAcondicionado" BOOLEAN NOT NULL DEFAULT false,
    "musica" BOOLEAN NOT NULL DEFAULT true,
    "espacioMaletas" BOOLEAN NOT NULL DEFAULT true,
    "paradasPermitidas" BOOLEAN NOT NULL DEFAULT false,
    "desvioMaximoKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "comentariosConductor" TEXT,

    CONSTRAINT "TripConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripStop" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "ciudad" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "horaEstimada" TIMESTAMP(3),
    "precioDesdeOrigen" DOUBLE PRECISION,

    CONSTRAINT "TripStop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripHistory" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "evento" "TripEventType" NOT NULL,
    "descripcion" TEXT,
    "metadata" TEXT,
    "userId" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cancellation" (
    "id" TEXT NOT NULL,
    "tripId" TEXT,
    "bookingId" TEXT,
    "canceladoPorId" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "descripcion" TEXT,
    "penalizacion" DOUBLE PRECISION DEFAULT 0,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cancellation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TripConfig_tripId_key" ON "TripConfig"("tripId");

-- CreateIndex
CREATE UNIQUE INDEX "Cancellation_tripId_key" ON "Cancellation"("tripId");

-- CreateIndex
CREATE UNIQUE INDEX "Cancellation_bookingId_key" ON "Cancellation"("bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "Rating_bookingId_raterId_key" ON "Rating"("bookingId", "raterId");

-- CreateIndex
CREATE UNIQUE INDEX "User_identificacion_key" ON "User"("identificacion");

-- AddForeignKey
ALTER TABLE "Upload" ADD CONSTRAINT "Upload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripConfig" ADD CONSTRAINT "TripConfig_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripStop" ADD CONSTRAINT "TripStop_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripHistory" ADD CONSTRAINT "TripHistory_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripHistory" ADD CONSTRAINT "TripHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_paradaOrigenId_fkey" FOREIGN KEY ("paradaOrigenId") REFERENCES "TripStop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_paradaDestinoId_fkey" FOREIGN KEY ("paradaDestinoId") REFERENCES "TripStop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cancellation" ADD CONSTRAINT "Cancellation_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cancellation" ADD CONSTRAINT "Cancellation_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cancellation" ADD CONSTRAINT "Cancellation_canceladoPorId_fkey" FOREIGN KEY ("canceladoPorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

