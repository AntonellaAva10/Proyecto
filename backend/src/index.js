const express = require("express");
require("dotenv").config({ quiet: true });
const { con_sequelize, ensureDatabase } = require("./database/db");
const router = require("./routes/route");
const cors = require("cors");
require("./models/Repuesto");
require("./models/ItemRepuesto");
require("./models/StockLocation");
require("./models/StockQuant");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

(async () => {
  try {
    if (process.env.NODE_ENV !== "production") {
      await ensureDatabase();
    }

    await con_sequelize.authenticate();
    console.log("✅ Base de datos lista y conexión establecida");

    await con_sequelize.sync();
    console.log("✅ Tablas sincronizadas");

    app.use(express.json());
    app.use("/api", router);

    app.get("/", (req, res) => {
      res.send(`✅ Servidor Node funcionando en puerto ${PORT}`);
    });

    app.listen(PORT, () =>
      console.log(`Servidor escuchando en puerto ${PORT}`)
    );
  } catch (error) {
    console.error(
      "❌ Error al inicializar la base de datos o servidor:",
      error
    );
    process.exit(1);
  }
})();