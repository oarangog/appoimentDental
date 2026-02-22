import nodemailer from "nodemailer";

/**
 * Módulo de Notificaciones por Correo Electrónico
 * Utilizando Nodemailer para envío de correos SMTP reales.
 */

export async function sendAppointmentEmail(to: string, patientName: string, appointmentDetails: any) {
  const isApproved = appointmentDetails.status === "APROBADA";
  const statusContext = isApproved
    ? `Nos alegra confirmar que tu cita ha sido Aprobada para el día ${new Date(appointmentDetails.date).toLocaleDateString()} a las ${appointmentDetails.time}.`
    : `Lo lamentamos, tu solicitud de cita fue Rechazada o se requiere reagendar. Por favor ponte en contacto con la clínica.`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: ${isApproved ? '#10b981' : '#ef4444'}; padding: 20px; text-align: center; color: white;">
        <h1 style="margin: 0;">🦷 DDS Santacruz</h1>
        <p style="margin: 5px 0 0;">Actualización de tu cita odontológica</p>
      </div>
      <div style="padding: 30px; background-color: #ffffff; color: #334155;">
        <h2 style="margin-top: 0;">Hola, ${patientName}</h2>
        <p style="font-size: 16px; line-height: 1.5;">${statusContext}</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #0f172a;">Detalles de la Cita:</h3>
          <ul style="list-style: none; padding: 0; margin: 0;">
            <li style="margin-bottom: 10px;"><strong>Servicio:</strong> ${appointmentDetails.serviceType}</li>
            <li style="margin-bottom: 10px;"><strong>Odontólogo:</strong> ${appointmentDetails.dentist.name}</li>
            <li style="margin-bottom: 10px;"><strong>Fecha:</strong> ${new Date(appointmentDetails.date).toLocaleDateString()}</li>
            <li><strong>Hora:</strong> ${appointmentDetails.time}</li>
          </ul>
        </div>
        
        <p style="font-size: 14px; color: #64748b; margin-top: 30px; text-align: center;">
          Corporación DDS Francisco Santacruz<br/>
          Por favor no respondas a este correo.
        </p>
      </div>
    </div>
  `;

  try {
    // Configuración del Transporter.
    // Para producción, la clínica debe colocar sus credenciales SMTP en el archivo .env
    // Ejemplo: Outlook, Gmail, AWS SES, SendGrid, etc.
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER, // "clinica@gmail.com"
        pass: process.env.SMTP_PASS, // "contraseña-de-aplicacion"
      },
    });

    // Si no hay credenciales en el entorno, solo logueamos para no dar error de timeout
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[Email Mock] ⚠ No hay credenciales SMTP. Simulando envío a: ${to}`);
      console.log(htmlContent);
      return true;
    }

    const info = await transporter.sendMail({
      from: `"Citas DDS Santacruz" <${process.env.SMTP_USER}>`,
      to: to,
      subject: `[DDS Santacruz] Tu cita ha sido ${appointmentDetails.status}`,
      html: htmlContent,
    });

    console.log(`[Email Service] ✅ Correo enviado a ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error("[Email Service] ❌ Error enviando correo:", error);
    return false; // Retornamos falso pero no interrumpimos el flujo de la app
  }
}

export async function sendNewAppointmentEmail(to: string, patientName: string, appointmentDetails: any) {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #f59e0b; padding: 20px; text-align: center; color: white;">
        <h1 style="margin: 0;">🦷 DDS Santacruz</h1>
        <p style="margin: 5px 0 0;">Solicitud de Cita Recibida</p>
      </div>
      <div style="padding: 30px; background-color: #ffffff; color: #334155;">
        <h2 style="margin-top: 0;">Hola, ${patientName}</h2>
        <p style="font-size: 16px; line-height: 1.5;">Hemos recibido con éxito tu solicitud de agendamiento. Por favor espera a que uno de nuestros auxiliares revise y apruebe tu cita pronto.</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #0f172a;">Detalles Solicitados:</h3>
          <ul style="list-style: none; padding: 0; margin: 0;">
            <li style="margin-bottom: 10px;"><strong>Servicio:</strong> ${appointmentDetails.serviceType}</li>
            <li style="margin-bottom: 10px;"><strong>Fecha Solicitada:</strong> ${new Date(appointmentDetails.date).toLocaleDateString()}</li>
            <li><strong>Hora Solicitada:</strong> ${appointmentDetails.time}</li>
            <li style="margin-top: 10px;"><strong>Estado:</strong> ⏳ Pendiente de Revisión</li>
          </ul>
        </div>
        
        <p style="font-size: 14px; color: #64748b; margin-top: 30px; text-align: center;">
          Corporación DDS Francisco Santacruz<br/>
          Por favor no respondas a este correo.
        </p>
      </div>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[Email Mock] ⚠ No hay credenciales SMTP. Simulando envío de CONFIRMACIÓN a: ${to}`);
      return true;
    }

    await transporter.sendMail({
      from: `"Citas DDS Santacruz" <${process.env.SMTP_USER}>`,
      to: to,
      subject: `[DDS Santacruz] Hemos recibido tu solicitud de cita`,
      html: htmlContent,
    });

    return true;
  } catch (error) {
    console.error("[Email Service] ❌ Error enviando correo de confirmación:", error);
    return false;
  }
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #3b82f6; padding: 20px; text-align: center; color: white;">
        <h1 style="margin: 0;">🦷 DDS Santacruz</h1>
        <p style="margin: 5px 0 0;">Recuperación de Contraseña</p>
      </div>
      <div style="padding: 30px; background-color: #ffffff; color: #334155; text-align: center;">
        <h2 style="margin-top: 0;">¿Olvidaste tu clave?</h2>
        <p style="font-size: 16px; line-height: 1.5; margin-bottom: 2rem;">
          Hemos recibido una solicitud para cambiar tu contraseña. Haz clic en el siguiente botón para crear una nueva.
        </p>
        
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
          Restablecer Contraseña
        </a>
        
        <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
          Si no realizaste esta solicitud, puedes ignorar este correo de forma segura. El enlace expirará en 1 hora.
        </p>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
          Corporación DDS Francisco Santacruz
        </p>
      </div>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[Email Mock] ⚠ No hay credenciales SMTP. Simulando envío de RESTABLECIMIENTO a: ${to}`);
      console.log(`URL DE RESETEO: ${resetUrl}`);
      return true;
    }

    await transporter.sendMail({
      from: `"Soporte DDS Santacruz" <${process.env.SMTP_USER}>`,
      to: to,
      subject: `[DDS Santacruz] Restablecer tu contraseña`,
      html: htmlContent,
    });

    return true;
  } catch (error) {
    console.error("[Email Service] ❌ Error enviando correo de reseteo:", error);
    return false;
  }
}
