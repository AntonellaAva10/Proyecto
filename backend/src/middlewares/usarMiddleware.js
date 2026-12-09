const jwt = require("jsonwebtoken");

const userMiddleware = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        mensaje: "Token de autenticación requerido"
      });
    }

    const token = authorization.split(" ")[1];

    jwt.verify(
      token,
      process.env.APP_JWT_SECRET_USER,
      (error, decoded) => {
        if (error) {
          return res.status(403).json({
            mensaje: "Token inválido o expirado"
          });
        }

        // Guardar información del usuario autenticado
        req.user = decoded;

        // Crear contexto para permisos y alcances
        req.context = {
          id_usuario: decoded.id_usuario,
          rol_id: decoded.rol_id
        };

        return next();
      }
    );

  } catch (error) {
    console.error("Error en autenticación:", error);

    return res.status(500).json({
      mensaje: "Error interno de autenticación"
    });
  }
};

module.exports = userMiddleware;
