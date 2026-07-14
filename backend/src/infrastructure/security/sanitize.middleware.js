// Protección contra XSS e inyección en inputs de texto.
// Complementa la validación de Zod y las queries parametrizadas de Prisma.

const DANGEROUS_PATTERN = /<[^>]*>|[<>'"`;\\]/g;

const sanitizeValue = (val) =>
  typeof val === 'string' ? val.replace(DANGEROUS_PATTERN, '').trim() : val;

const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      obj[key] = sanitizeValue(obj[key]);
    } else if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      sanitizeObject(obj[key]);
    }
  }
};

const sanitize = (req, res, next) => {
  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);
  next();
};

module.exports = sanitize;
