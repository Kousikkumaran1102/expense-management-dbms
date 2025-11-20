 const Transaction = require("../models/transactionModel");

// Add a transaction
exports.addTransaction = async (req, res) => {
  try {
    const { userId, amount, description, category, date } = req.body;

    const transaction = await Transaction.create({
      userId,
      amount,
      description,
      category,
      date,
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error("Error adding transaction:", error);
    res.status(500).json({ message: "Error adding transaction", error });
  }
};

// Get transactions for a specific user
exports.getTransactionsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const transactions = await Transaction.findAll({
      where: { userId },
      order: [["date", "DESC"]],
    });

    res.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ message: "Error fetching transactions", error });
  }
};
