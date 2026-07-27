FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY . .

RUN mkdir -p uploads/avatars uploads/documents uploads/vehicles

EXPOSE 3000

# Aplica migraciones pendientes y arranca — en docker-compose la DB ya está lista
# gracias al healthcheck de postgres (ver depends_on.condition: service_healthy).
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
