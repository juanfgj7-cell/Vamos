// Promueve un usuario existente a rol ADMIN.
// Uso: node scripts/create-admin.js correo@ejemplo.com
require('dotenv').config();
const prisma = require('../src/infrastructure/database/prisma.client');

const main = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error('Uso: node scripts/create-admin.js correo@ejemplo.com');
    process.exit(1);
  }

  const user = await prisma.user.findFirst({ where: { email, deletedAt: null } });
  if (!user) {
    console.error(`No existe ningún usuario activo con el correo "${email}". Regístralo primero desde la app.`);
    process.exit(1);
  }

  if (user.role === 'ADMIN') {
    console.log(`${email} ya es ADMIN.`);
    process.exit(0);
  }

  await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
  console.log(`${email} ahora es ADMIN.`);
};

main()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => prisma.$disconnect());
