 const { DataTypes } = require("sequelize");
const sequelize = require("../config/connectDb");

const Transaction = sequelize.define(
  "Transaction",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
     userId: {
      type: DataTypes.STRING,
      allowNull: false, // required
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,  // ✅ Only stores date (YYYY-MM-DD)
      allowNull: false,
    },
  },
  {
    tableName: "transactions",
    createdAt: false,   // ❌ remove createdAt
    updatedAt: false,   // ❌ remove updatedAt
  }
);

module.exports = Transaction;
