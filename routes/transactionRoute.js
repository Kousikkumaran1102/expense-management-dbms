 // routes/transactionRoute.js
const express = require("express");
const router = express.Router();
const { addTransaction, getTransactionsByUser } = require("../controllers/transactionController");

// Routes
router.post("/", addTransaction);
router.get("/:userId", getTransactionsByUser);

module.exports = router;
