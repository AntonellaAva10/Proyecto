const express = require("express");
const router = express.Router();
const userMiddleware = require("../middlewares/usarMiddleware.js");
const { tienePermiso, aplicarAlcance, soloCliente } = require("../middlewares/permisos.js");
const authController = require("../controllers/authController.js");
const ClienteController = require("../controllers/ClienteController.js");
const FacturaController = require("../controllers/FacturaController.js");
const InformeController = require("../controllers/InformeController.js");
const MaquinaController = require("../controllers/MaquinaController.js");
const PresupuestoController = require("../controllers/PresupuestoController.js");
const ServicioController = require("../controllers/ServicioController.js");
const TecnicoController = require("../controllers/TecnicoController.js");
const UsuarioController = require("../controllers/UsuarioController.js");
const VentaController = require("../controllers/VentaController.js");
const StockQuantController = require("../controllers/StockQuantController.js");
const RepuestoController = require("../controllers/RepuestoController.js");
const StockLocationController = require("../controllers/StockLocationController.js");
const ItemRepuestoController = require("../controllers/ItemRepuestoController.js");

// Clientes
router.get("/clientes", userMiddleware, tienePermiso("clientes", "ver"), ClienteController.getClientes);
router.post("/clientes", userMiddleware, tienePermiso("clientes", "crear"), ClienteController.createCliente);
router.get("/clientes/:id", userMiddleware, tienePermiso("clientes", "ver"), ClienteController.getClientesById);
router.put("/clientes/:id", userMiddleware, tienePermiso("clientes", "modificar"), ClienteController.updateCliente);
router.delete("/clientes/:id", userMiddleware, tienePermiso("clientes", "eliminar"), ClienteController.deleteCliente);

// Máquinas
router.get("/maquinas", userMiddleware, tienePermiso("maquinas", "ver"), aplicarAlcance("maquinas"), MaquinaController.getMaquinas);
router.get("/maquinas/:id", userMiddleware, tienePermiso("maquinas", "ver"), aplicarAlcance("maquinas"), MaquinaController.getMaquinaById);
router.post("/maquinas", userMiddleware, tienePermiso("maquinas", "crear"), MaquinaController.createMaquinas);
router.put("/maquinas/:id", userMiddleware, tienePermiso("maquinas", "modificar"), aplicarAlcance("maquinas"), MaquinaController.updateMaquina);
router.delete("/maquinas/:id", userMiddleware, tienePermiso("maquinas", "eliminar"), aplicarAlcance("maquinas"), MaquinaController.deleteMaquina);

// Técnicos (la ruta específica va antes que /:id)
router.get("/tecnicos/usuarios-disponibles", userMiddleware, tienePermiso("tecnicos", "ver"), TecnicoController.getUsuariosDisponibles);
router.get("/tecnicos", userMiddleware, tienePermiso("tecnicos", "ver"), TecnicoController.getTecnicos);
router.get("/tecnicos/:id", userMiddleware, tienePermiso("tecnicos", "ver"), TecnicoController.getTecnicoById);
router.post("/tecnicos", userMiddleware, tienePermiso("tecnicos", "crear"), TecnicoController.createTecnico);
router.put("/tecnicos/:id", userMiddleware, tienePermiso("tecnicos", "modificar"), TecnicoController.updateTecnico);
router.delete("/tecnicos/:id", userMiddleware, tienePermiso("tecnicos", "eliminar"), TecnicoController.deleteTecnico);

// Presupuestos
router.get("/presupuestos", userMiddleware, tienePermiso("presupuestos", "ver"), PresupuestoController.getPresupuestos);
router.get("/presupuestos/:id", userMiddleware, tienePermiso("presupuestos", "ver"), PresupuestoController.getPresupuestoById);
router.post("/presupuestos", userMiddleware, tienePermiso("presupuestos", "crear"), PresupuestoController.createPresupuesto);
router.put("/presupuestos/:id", userMiddleware, tienePermiso("presupuestos", "modificar"), PresupuestoController.updatePresupuesto);
router.delete("/presupuestos/:id", userMiddleware, tienePermiso("presupuestos", "eliminar"), PresupuestoController.deletePresupuesto);
router.post("/presupuestos/solicitar", userMiddleware, soloCliente(), PresupuestoController.solicitarPresupuesto);

// Servicios
router.get("/servicios", userMiddleware, tienePermiso("servicios", "ver"), aplicarAlcance("servicios"), ServicioController.getServicios);
router.get("/servicios/:id", userMiddleware, tienePermiso("servicios", "ver"), aplicarAlcance("servicios"), ServicioController.getServicioById);
router.post("/servicios", userMiddleware, tienePermiso("servicios", "crear"), ServicioController.createServicio);
router.put("/servicios/:id", userMiddleware, tienePermiso("servicios", "modificar"), aplicarAlcance("servicios"), ServicioController.updateServicio);
router.delete("/servicios/:id", userMiddleware, tienePermiso("servicios", "eliminar"), aplicarAlcance("servicios"), ServicioController.deleteServicio);

// Informes
router.get("/informes", userMiddleware, tienePermiso("informes", "ver"), aplicarAlcance("informes"), InformeController.getInformes);
router.get("/informes/:id", userMiddleware, tienePermiso("informes", "ver"), aplicarAlcance("informes"), InformeController.getInformeById);
router.post("/informes", userMiddleware, tienePermiso("informes", "crear"), InformeController.createInforme);
router.put("/informes/:id", userMiddleware, tienePermiso("informes", "modificar"), aplicarAlcance("informes"), InformeController.updateInforme);
router.delete("/informes/:id", userMiddleware, tienePermiso("informes", "eliminar"), aplicarAlcance("informes"), InformeController.deleteInforme);

// Usuarios
router.post("/usuario/register", UsuarioController.register);
router.post("/usuario/login", UsuarioController.login);
router.get("/usuarios", userMiddleware, tienePermiso("usuarios", "ver"), UsuarioController.getUsuarios);
router.get("/usuarios/:id", userMiddleware, tienePermiso("usuarios", "ver"), UsuarioController.getUsuarioById);
router.put("/usuarios/:id", userMiddleware, tienePermiso("usuarios", "modificar"), UsuarioController.updateUsuario);
// Cambiar la contraseña: solo con token; el controlador tiene que comprobar que sea la propia (o admin)
router.put("/usuarios/:id/password", userMiddleware, UsuarioController.updatePassword);

// Permisos del usuario logueado (para refrescar el front sin volver a iniciar sesión)
router.get("/permisos", userMiddleware, UsuarioController.obtenerPermisos);

router.post( "/usuario/completar-registro/:token", UsuarioController.completarRegistro );

// Venta de repuestos
router.get("/ventas", userMiddleware, tienePermiso("ventas", "ver"), VentaController.getVentas);
router.get("/ventas/:id", userMiddleware, tienePermiso("ventas", "ver"), VentaController.getVentaById);
router.post("/ventas", userMiddleware, tienePermiso("ventas", "crear"), VentaController.createVenta);
router.put("/ventas/:id", userMiddleware, tienePermiso("ventas", "modificar"), VentaController.updateVenta);
router.delete("/ventas/:id", userMiddleware, tienePermiso("ventas", "eliminar"), VentaController.deleteVenta);

// Facturas
router.get("/facturas", userMiddleware, tienePermiso("facturas", "ver"), FacturaController.getFacturas);
router.get("/facturas/:id", userMiddleware, tienePermiso("facturas", "ver"), FacturaController.getFacturaById);
router.post("/facturas", userMiddleware, tienePermiso("facturas", "crear"), FacturaController.createFactura);
router.put("/facturas/:id", userMiddleware, tienePermiso("facturas", "modificar"), FacturaController.updateFactura);
router.delete("/facturas/:id", userMiddleware, tienePermiso("facturas", "eliminar"), FacturaController.deleteFactura);

// Repuestos
router.get("/repuestos", userMiddleware, tienePermiso("repuestos", "ver"), RepuestoController.getRepuestos);
router.get("/repuestos/:id", userMiddleware, tienePermiso("repuestos", "ver"), RepuestoController.getRepuestoById);
router.post("/repuestos", userMiddleware, tienePermiso("repuestos", "crear"), RepuestoController.createRepuesto);
router.put("/repuestos/:id", userMiddleware, tienePermiso("repuestos", "modificar"), RepuestoController.updateRepuesto);
router.delete("/repuestos/:id", userMiddleware, tienePermiso("repuestos", "eliminar"), RepuestoController.deleteRepuesto);

// StockQuants
router.get("/stockquants", userMiddleware, tienePermiso("stockquants", "ver"), StockQuantController.getStockQuants);
router.get("/stockquants/:id", userMiddleware, tienePermiso("stockquants", "ver"), StockQuantController.getStockQuantById);
router.post("/stockquants", userMiddleware, tienePermiso("stockquants", "crear"), StockQuantController.createStockQuant);
router.put("/stockquants/:id", userMiddleware, tienePermiso("stockquants", "modificar"), StockQuantController.updateStockQuant);
router.delete("/stockquants/:id", userMiddleware, tienePermiso("stockquants", "eliminar"), StockQuantController.deleteStockQuant);

// StockLocations
router.get("/stocklocations", userMiddleware, tienePermiso("stocklocations", "ver"), StockLocationController.getStockLocations);
router.get("/stocklocations/:id", userMiddleware, tienePermiso("stocklocations", "ver"), StockLocationController.getStockLocationById);
router.post("/stocklocations", userMiddleware, tienePermiso("stocklocations", "crear"), StockLocationController.createStockLocation);
router.put("/stocklocations/:id", userMiddleware, tienePermiso("stocklocations", "modificar"), StockLocationController.updateStockLocation);
router.delete("/stocklocations/:id", userMiddleware, tienePermiso("stocklocations", "eliminar"), StockLocationController.deleteStockLocation);

// ItemRepuestos
router.get("/itemrepuestos", userMiddleware, tienePermiso("itemrepuestos", "ver"), ItemRepuestoController.getItemRepuestos);
router.get("/itemrepuestos/:id", userMiddleware, tienePermiso("itemrepuestos", "ver"), ItemRepuestoController.getItemRepuestoById);
router.post("/itemrepuestos", userMiddleware, tienePermiso("itemrepuestos", "crear"), ItemRepuestoController.createItemRepuesto);
router.put("/itemrepuestos/:id", userMiddleware, tienePermiso("itemrepuestos", "modificar"), ItemRepuestoController.updateItemRepuesto);
router.delete("/itemrepuestos/:id", userMiddleware, tienePermiso("itemrepuestos", "eliminar"), ItemRepuestoController.deleteItemRepuesto);

module.exports = router;