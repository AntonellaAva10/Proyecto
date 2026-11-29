const Rol = require("../models/Rol");

class RolService {
  static async deleteRol(id) {
    const rol = await Rol.findByPk(id);

    if (!rol) {
      return null;
    }

    await rol.update({ activo: 1 });

    return rol;
  }
}

module.exports = RolService;