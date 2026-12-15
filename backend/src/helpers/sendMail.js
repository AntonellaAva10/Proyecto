require("dotenv").config();

const handlebars = require("handlebars");
const mjml2html = require("mjml");
const path = require("path");
const fs = require("fs/promises");

const { enviarCorreo } = require("../service/emailService");

const imagePath = path.join(
    __dirname,
    "../public/logo_witech_new.png"
);

const sendMail = async ({
    to,
    subject,
    mailName,
    data = {},
    proveedor = "zoho",
}) => {
    try {
        if (!to || !subject || !mailName) {
            throw new Error(
                "Faltan datos obligatorios para enviar el correo"
            );
        }

        // Leer plantilla MJML
        const templatePath = path.join(__dirname, mailName);
        const source = await fs.readFile(templatePath, "utf-8");

        // Procesar Handlebars
        const template = handlebars.compile(source);
        const mjmlContent = template(data);

        console.log("Plantilla MJML procesada correctamente");

        // Convertir MJML a HTML
        const resultado = await mjml2html(mjmlContent, {
            validationLevel: "soft",
        });
        console.log("Tipo de resultado MJML:", typeof resultado);
        console.log("Resultado MJML:", {
        html: typeof resultado?.html,
        htmlLength: resultado?.html?.length,
        errors: resultado?.errors,
        keys: resultado ? Object.keys(resultado) : null,
        });

        console.log("HTML generado:", !!resultado.html);

        if (!resultado || !resultado.html) {
            throw new Error("MJML no generó HTML");
        }

        // Validar errores de MJML
        const errors = resultado.errors || [];

        if (errors.length > 0) {
            console.error("Errores en la plantilla MJML:", errors);
            throw new Error("La plantilla MJML contiene errores");
        }

        // Comprobar existencia del logo
        await fs.access(imagePath);

        // Enviar correo utilizando Gmail o Zoho
        const info = await enviarCorreo(proveedor, {
            to,
            subject,
            replyTo: process.env.SMTP_REPLY_TO,
            html: resultado.html,
            attachments: [
                {
                    filename: "logo_witech_new.png",
                    path: imagePath,
                    cid: "logo_witech_new",
                },
            ],
        });

        console.log(
            `Correo enviado correctamente mediante ${proveedor}:`,
            info.messageId
        );

        return info;

    } catch (error) {
        console.error("Error al enviar el correo:", error.message);
        throw error;
    }
};

module.exports = sendMail;
