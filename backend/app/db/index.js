require("dotenv").config({ path: "app/.env" });
const { DataSource } = require("typeorm");

const AppDataSource = new DataSource({
  type: process.env.DB_TYPE || "mysql",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || "root",
  password: process.env.DB_PASSWORD || "Password_2547422",
  database: process.env.DB_DATABASE || "tarot-app",
  entities: ["app/models/*.entity.js"],
  synchronize:
    process.env.NODE_ENV !== "production" && process.env.DB_TYPE === "mysql",
  logging: false,
});

module.exports = { AppDataSource };
