// Contenido legal mostrado en TermsScreen/PrivacyScreen. Punto único de edición para
// los datos de la entidad — actualízalos cuando VAMOS se constituya formalmente.
//
// AVISO PARA QUIEN EDITE ESTO: el texto describe con precisión lo que la app hace hoy
// (qué datos recolecta, con quién los comparte, qué automatiza y qué no). Si agregas o
// quitas una funcionalidad que toque datos personales o el flujo de pagos, actualiza
// también el documento correspondiente — y antes de publicar en las tiendas, que un
// abogado lo revise; esto es un borrador funcional, no asesoría legal.

export const LEGAL_INFO = {
  nombreComercial: 'VAMOS',
  razonSocial: 'VAMOS EC [razón social pendiente de constitución]',
  correoContacto: 'soporte@vamos.ec', // TODO: reemplazar por un correo real antes de lanzar
  ultimaActualizacion: '20 de julio de 2026',
};

export interface LegalSection {
  heading: string;
  body: string;
}

export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: '1. Qué es VAMOS',
    body:
      'VAMOS es una plataforma que conecta a personas que ya van a viajar entre ciudades de Ecuador ' +
      'con pasajeros que necesitan el mismo trayecto, para compartir el costo del combustible. ' +
      'VAMOS no es una empresa de transporte ni de taxis: no opera vehículos propios, no emplea ' +
      'conductores, y no reemplaza al transporte público. El conductor es un particular que comparte ' +
      'su propio viaje bajo un modelo de reparto de gastos, no de lucro comercial.',
  },
  {
    heading: '2. Quién puede usar VAMOS',
    body:
      'Debes tener al menos 18 años y proporcionar información verídica al registrarte (nombre, cédula, ' +
      'correo y teléfono reales). Cada persona puede tener una sola cuenta. La misma cuenta puede publicar ' +
      'viajes como conductor un día y reservar como pasajero al siguiente — no hay cuentas separadas por rol.',
  },
  {
    heading: '3. Requisitos para publicar viajes como conductor',
    body:
      'Para publicar un viaje necesitas: (a) registrar tu vehículo en la app, y (b) subir tu cédula y ' +
      'licencia de conducir para que un administrador de VAMOS las revise y apruebe. Sin la licencia ' +
      'aprobada, la app no te permite publicar viajes. Esto es una medida de seguridad para los pasajeros, ' +
      'no una garantía absoluta: sigues siendo responsable de conducir con tu licencia vigente, tu vehículo ' +
      'en regla y el seguro que la ley ecuatoriana exige.',
  },
  {
    heading: '4. Reservas, precio y pagos',
    body:
      'El conductor fija el precio por asiento al publicar el viaje. VAMOS cobra una comisión porcentual ' +
      'sobre el monto pagado por el pasajero (visible antes de reservar). Por defecto el pago es en ' +
      'efectivo: el conductor confirma manualmente en la app que lo recibió al finalizar el viaje. Tarjeta ' +
      'y transferencia están contempladas para el futuro, pero hoy no hay una pasarela de pago electrónico ' +
      'activa — si intentas pagar por esos medios, la app te lo indicará.',
  },
  {
    heading: '5. Cancelaciones',
    body:
      'Tanto el conductor como el pasajero pueden cancelar una reserva pendiente o aceptada desde la app, ' +
      'indicando un motivo. Si la cancelación ocurre después de haberse realizado un pago, el reembolso no ' +
      'es automático todavía: escríbenos a ' + LEGAL_INFO.correoContacto + ' y lo resolvemos manualmente caso por caso.',
  },
  {
    heading: '6. Calificaciones y conducta',
    body:
      'Al finalizar un viaje, conductor y pasajero pueden calificarse mutuamente. Está prohibido usar VAMOS ' +
      'para otro fin que no sea compartir un viaje real entre las ciudades indicadas, así como cualquier ' +
      'forma de acoso, discriminación, o conducir bajo efectos de alcohol o sustancias. El incumplimiento de ' +
      'estas reglas o de las leyes de tránsito ecuatorianas puede resultar en la suspensión o cierre de tu cuenta.',
  },
  {
    heading: '7. Responsabilidad',
    body:
      'VAMOS facilita el contacto y la coordinación entre conductor y pasajero, pero no es parte del viaje: ' +
      'no controla la conducción, el estado mecánico del vehículo, ni las decisiones tomadas durante el ' +
      'trayecto. Cada conductor es responsable de contar con la licencia, el seguro y los permisos que exige ' +
      'la ley para transportar pasajeros de forma compartida.',
  },
  {
    heading: '8. Cambios a estos términos',
    body:
      'Podemos actualizar estos Términos cuando cambien las funciones de la app. Si el cambio es ' +
      'significativo, te lo notificaremos dentro de la app antes de que siga aplicando.',
  },
  {
    heading: '9. Ley aplicable y contacto',
    body:
      'Estos Términos se rigen por las leyes de la República del Ecuador. Para preguntas, escríbenos a ' +
      LEGAL_INFO.correoContacto + '.',
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: '1. Qué datos recolectamos',
    body:
      'Datos de identidad (nombre, cédula, correo, teléfono, foto de perfil); si eres conductor, además tu ' +
      'vehículo y fotos de tu cédula, licencia, matrícula y seguro para verificación; tu historial de viajes, ' +
      'reservas, calificaciones y mensajes de chat con la contraparte de cada reserva; y, mientras un viaje ' +
      'está en curso, tu ubicación GPS en tiempo real (si eres el conductor transmitiéndola, o el pasajero ' +
      'recibiéndola) — esta ubicación no se guarda con historial, solo se retransmite mientras dura el viaje.',
  },
  {
    heading: '2. Para qué usamos tus datos',
    body:
      'Para operar el servicio de match entre conductores y pasajeros, verificar la identidad de quienes ' +
      'conducen (dando más confianza a los pasajeros), calcular precios y comisiones, permitir la ' +
      'comunicación entre las dos partes de una reserva, mostrar la ubicación del conductor a pasajeros con ' +
      'reserva aceptada durante el viaje, y enviarte notificaciones sobre el estado de tus reservas, viajes y pagos.',
  },
  {
    heading: '3. Con quién se comparte',
    body:
      'La contraparte de una reserva (conductor o pasajero) ve tu nombre y foto; una vez aceptada la reserva, ' +
      'también tu teléfono. Un administrador de VAMOS revisa los documentos de verificación que subes. ' +
      'Usamos OpenStreetMap para ubicar direcciones (recibe el texto de la dirección que buscas, no tu ' +
      'identidad), Expo para enviar notificaciones push (recibe un identificador de tu dispositivo), y un ' +
      'proveedor de correo para enviarte verificaciones y recuperación de contraseña. No vendemos tus datos ' +
      'a terceros con fines publicitarios.',
  },
  {
    heading: '4. Dónde se guardan y por cuánto tiempo',
    body:
      'Tus datos se almacenan en la infraestructura propia de VAMOS mientras tu cuenta esté activa. Si tu ' +
      'cuenta es eliminada o suspendida, conservamos lo mínimo necesario para cumplir obligaciones legales o ' +
      'contables (por ejemplo, registros de pagos), y removemos el resto.',
  },
  {
    heading: '5. Tus derechos',
    body:
      'De acuerdo con la Ley Orgánica de Protección de Datos Personales de Ecuador, puedes solicitar acceso, ' +
      'rectificación, eliminación u oposición al tratamiento de tus datos. Hoy este proceso se maneja de ' +
      'forma manual: escríbenos a ' + LEGAL_INFO.correoContacto + ' y te responderemos en un plazo razonable.',
  },
  {
    heading: '6. Seguridad',
    body:
      'Tu contraseña se guarda cifrada, nunca en texto plano. Los documentos de verificación solo son ' +
      'visibles para administradores autorizados. Usamos tokens de sesión con expiración corta para proteger tu cuenta.',
  },
  {
    heading: '7. Menores de edad',
    body: 'VAMOS no está dirigido a menores de 18 años y no recolectamos intencionalmente datos de menores.',
  },
  {
    heading: '8. Cambios a esta política',
    body:
      'Si cambiamos qué datos recolectamos o cómo los usamos, actualizaremos este documento y te lo ' +
      'notificaremos dentro de la app.',
  },
  {
    heading: '9. Contacto',
    body: 'Para cualquier duda sobre tus datos, escríbenos a ' + LEGAL_INFO.correoContacto + '.',
  },
];
