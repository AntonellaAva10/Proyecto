const Permiso = require("../models/Permiso");
const Rol = require("../models/Rol");
const Modelo = require("../models/Modelo");

class PermisoService {
  static async deletePermiso(id) {
    const permiso = await Permiso.findByPk(id);

    if (!permiso) {
      return null;
    }

    await permiso.update({ activo: 1 });
    await Rol.update({ activo: 1 }, { where: { id: permiso.rol_id } });
    await Modelo.update({ activo: 1 }, { where: { id: permiso.modelo_id } });

    return permiso;
  }
}

module.exports = PermisoService;