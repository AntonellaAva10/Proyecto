const sendMail = require("./sendMail");

const enviarVerificacionEmail = async (usuario, enlace) => {
    return await sendMail({
        to: usuario.email,
        subject: "Bienvenido a WiTech",
        mailName: "registro.mjml",
        data: {
            nombre: usuario.nombre,
            enlace,
        },
    });
};

module.exports = {
    enviarVerificacionEmail,
};
