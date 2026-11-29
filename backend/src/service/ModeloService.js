const Modelo = require("../models/Modelo");

class ModeloService {
  static async deleteModelo(id) {
    const modelo = await Modelo.findByPk(id);

    if (!modelo) {
      return null;
    }

    await modelo.update({ activo: 1 });

    return modelo;
  }
}

module.exports = ModeloService;