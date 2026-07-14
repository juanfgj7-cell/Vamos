const nodemailer = require('nodemailer');

const createTransporter = () =>
  nodemailer.createTransport({
    host:   process.env.EMAIL_HOST,
    port:   parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const sendVerificationEmail = async (to, token) => {
  const url = `${process.env.APP_URL}/auth/verify-email?token=${token}`;
  await createTransporter().sendMail({
    from:    `"VAMOS" <${process.env.EMAIL_FROM}>`,
    to,
    subject: 'Verifica tu correo - VAMOS',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#2563eb">Bienvenido a VAMOS</h2>
        <p>Haz clic en el botón para verificar tu correo electrónico. El enlace expira en 24 horas.</p>
        <a href="${url}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold">
          Verificar correo
        </a>
        <p style="color:#6b7280;font-size:12px;margin-top:24px">Si no creaste esta cuenta, ignora este mensaje.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (to, token) => {
  const url = `${process.env.APP_URL}/auth/reset-password?token=${token}`;
  await createTransporter().sendMail({
    from:    `"VAMOS" <${process.env.EMAIL_FROM}>`,
    to,
    subject: 'Recupera tu contraseña - VAMOS',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#2563eb">Recuperación de contraseña</h2>
        <p>Haz clic en el botón para restablecer tu contraseña. El enlace expira en 1 hora.</p>
        <a href="${url}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold">
          Restablecer contraseña
        </a>
        <p style="color:#6b7280;font-size:12px;margin-top:24px">Si no solicitaste esto, ignora este mensaje.</p>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
