require("dotenv").config();

const nodemailer = require("nodemailer");

// Configuración Gmail
const gmailTransporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASSWORD,
    },
});

// Configuración Zoho
const zohoTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

// Seleccionar proveedor
const obtenerTransporter = (proveedor) => {
    switch (proveedor) {
        case "gmail":
            return {
                transporter: gmailTransporter,
                remitente: process.env.GMAIL_USER,
            };

        case "zoho":
        return {
            transporter: zohoTransporter,
            remitente: process.env.SMTP_FROM || process.env.SMTP_USER,
        };

        default:
            throw new Error("Proveedor de correo no válido");
    }
};

// Enviar correo
const enviarCorreo = async (proveedor, opciones) => {
    if (!opciones || !opciones.to || !opciones.subject) {
        throw new Error("Faltan datos para enviar el correo");
    }

    const { transporter, remitente } =
        obtenerTransporter(proveedor);

    if (!remitente) {
        throw new Error(
            `No está configurado el usuario de ${proveedor}`
        );
    }

    return await transporter.sendMail({
        ...opciones,
        from: remitente,
    });
};

// Verificar conexión SMTP
const verificarSMTP = async (proveedor) => {
    const { transporter } = obtenerTransporter(proveedor);

    return await transporter.verify();
};

module.exports = {
    enviarCorreo,
    verificarSMTP,
    gmailTransporter,
    zohoTransporter,
};
