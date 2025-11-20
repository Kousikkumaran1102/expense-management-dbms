 
const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.MYSQL_DB,       // database name
  process.env.MYSQL_USER,     // mysql username
  process.env.MYSQL_PASSWORD, // mysql password
  {
    host: process.env.MYSQL_HOST || "localhost",
    dialect: "mysql",
    logging: false,
  }
);

// Test connection
sequelize
  .authenticate()
  .then(() => console.log("✅ MySQL Connected"))
  .catch((err) => console.error("❌ MySQL Connection Error:", err));

module.exports = sequelize;
