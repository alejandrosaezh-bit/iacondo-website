import nodemailer from 'nodemailer';

/**
 * Vercel Serverless Function: /api/send-email
 * Relay transaccional HTTPS para IA Condo (www.iacondo.com y app.iacondo.com).
 * Permite enviar correos transaccionales (recuperación de contraseñas, bienvenida,
 * notificaciones de condominio y soporte) a través de IONOS SMTP (@iacondo.com)
 * sin bloqueos de puertos SMTP en proveedores cloud como Render.
 */
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Internal-Key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedKey = process.env.INTERNAL_EMAIL_KEY || '';
  if (!expectedKey) {
    return res.status(500).json({ error: 'INTERNAL_EMAIL_KEY no configurada en el servidor.' });
  }

  const providedKey =
    req.headers['x-internal-key'] ||
    (req.headers.authorization ? req.headers.authorization.replace(/^Bearer\s+/i, '') : '') ||
    req.body?.internalKey;

  if (providedKey !== expectedKey) {
    return res.status(401).json({ error: 'No autorizado para envío de correo transaccional.' });
  }

  const {
    to,
    cc,
    bcc,
    subject,
    html,
    text,
    fromName,
    fromEmail,
    replyTo,
    customSmtp,
    attachments,
  } = req.body || {};

  if (!to || !subject || (!html && !text)) {
    return res.status(400).json({ error: 'Faltan parámetros requeridos (to, subject, html/text).' });
  }

  const smtpHost = customSmtp?.host || process.env.SMTP_HOST || 'smtp.ionos.es';
  const smtpPort = Number(customSmtp?.port || process.env.SMTP_PORT || 465);
  const smtpUser = customSmtp?.user || process.env.SMTP_USER || 'hola@iacondo.com';
  const smtpPass = customSmtp?.pass || process.env.SMTP_PASS || '';

  if (!smtpPass) {
    return res.status(500).json({ error: 'Credenciales SMTP no configuradas en el servidor.' });
  }

  const senderName = (fromName || 'IA Condo').replace(/"/g, '');
  // Para evitar rechazos SPF/DKIM en IONOS, el remitente autenticado debe coincidir con smtpUser
  // o ser un buzón autorizado del mismo dominio, usando replyTo para respuestas específicas.
  const senderAddress = customSmtp?.user ? customSmtp.user : smtpUser;
  const replyToHeader = replyTo || fromEmail || 'soporte@iacondo.com';

  const normalizedAttachments =
    Array.isArray(attachments) && attachments.length > 0
      ? attachments
          .filter((att) => att && att.filename && att.content)
          .map((att) => ({
            filename: String(att.filename),
            contentType: att.contentType || 'application/octet-stream',
            content:
              att.encoding === 'base64' || typeof att.content === 'string'
                ? Buffer.from(String(att.content), 'base64')
                : att.content,
          }))
      : undefined;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const info = await transporter.sendMail({
      from: `"${senderName}" <${senderAddress}>`,
      replyTo: replyToHeader,
      to,
      cc: cc || undefined,
      bcc: bcc || undefined,
      subject,
      html: html || undefined,
      text: text || undefined,
      attachments: normalizedAttachments,
    });

    return res.status(200).json({
      ok: true,
      messageId: info.messageId,
      to,
      sentFrom: senderAddress,
      attachmentsCount: normalizedAttachments ? normalizedAttachments.length : 0,
    });
  } catch (error) {
    console.error('Error en /api/send-email:', error);
    return res.status(500).json({
      ok: false,
      error: 'Error enviando correo vía SMTP',
      details: String(error?.message || error),
    });
  }
}
