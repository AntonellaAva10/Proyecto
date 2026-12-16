const mysql = require("mysql2/promise");
const { Sequelize } = require("sequelize");

const DB_NAME = process.env.DB_NAME || "maquinas";
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_PORT = Number(process.env.DB_PORT || 3306);

const con_sequelize = new Sequelize(
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  {
    host: DB_HOST,
    dialect: "mysql",
    port: DB_PORT,
    logging: false,
    define: { timestamps: false },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    port: DB_PORT,
  });

  try {
    await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_unicode_ci;`
    );
  } finally {
    await connection.end();
  }
}

module.exports = { con_sequelize, ensureDatabase };

