import csvParser from "csv-parser";
import fs from "fs";
import Transaction from "../models/Transaction.js";
import { getFraudPrediction } from "../services/mlService.js";
import { buildFraudCSV } from "../utils/csvReport.js";

const getRecentTransactionCount = async (userId) => {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return Transaction.countDocuments({
    user: userId,
    createdAt: { $gte: fiveMinutesAgo }
  });
};

export const predictFraud = async (req, res) => {
  try {
    const { cardHolderName, cardNumber, amount, location, deviceType, transactionType } = req.body;

    if (!cardHolderName || !cardNumber || !amount || !location || !deviceType || !transactionType) {
      return res.status(400).json({ message: "All transaction fields are required." });
    }

    const recentTransactionCount = await getRecentTransactionCount(req.user._id);
    const prediction = await getFraudPrediction({
      amount: Number(amount),
      location,
      deviceType,
      transactionType,
      recentTransactionCount
    });

    const transaction = await Transaction.create({
      user: req.user._id,
      cardHolderName,
      cardNumber,
      amount: Number(amount),
      location,
      deviceType,
      transactionType,
      isFraud: prediction.isFraud,
      fraudProbability: prediction.fraudProbability
    });

    if (prediction.isFraud && req.app.get("io")) {
      req.app.get("io").emit("fraud_alert", {
        message: `Fraud alert: ${cardHolderName}'s transaction flagged.`,
        transactionId: transaction._id,
        fraudProbability: prediction.fraudProbability
      });
    }

    return res.status(201).json({
      message: "Transaction analyzed successfully.",
      transaction
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";
    const isFraud = req.query.isFraud;
    const skip = (page - 1) * limit;

    const query = {
      ...(req.user.role === "user" ? { user: req.user._id } : {}),
      ...(isFraud === "true" ? { isFraud: true } : {}),
      ...(isFraud === "false" ? { isFraud: false } : {}),
      $or: [
        { cardHolderName: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { deviceType: { $regex: search, $options: "i" } },
        { transactionType: { $regex: search, $options: "i" } }
      ]
    };

    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Transaction.countDocuments(query)
    ]);

    return res.status(200).json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getFraudTransactions = async (req, res) => {
  try {
    const query = {
      isFraud: true,
      ...(req.user.role === "user" ? { user: req.user._id } : {})
    };

    const fraudTransactions = await Transaction.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ fraudTransactions });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    const isOwner = transaction.user.toString() === req.user._id.toString();
    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({ message: "You cannot delete this transaction." });
    }

    await transaction.deleteOne();
    return res.status(200).json({ message: "Transaction deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const uploadCSV = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "CSV file is required." });
  }

  const records = [];
  fs.createReadStream(req.file.path)
    .pipe(csvParser())
    .on("data", (row) => records.push(row))
    .on("end", async () => {
      try {
        const analyzed = [];
        for (const row of records) {
          const prediction = await getFraudPrediction({
            amount: Number(row.amount || 0),
            location: row.location || "Unknown",
            deviceType: row.deviceType || "unknown",
            transactionType: row.transactionType || "online",
            recentTransactionCount: 1
          });

          analyzed.push({
            cardHolderName: row.cardHolderName || "Unknown",
            cardNumber: row.cardNumber || "0000000000000000",
            amount: Number(row.amount || 0),
            location: row.location || "Unknown",
            deviceType: row.deviceType || "unknown",
            transactionType: row.transactionType || "online",
            isFraud: prediction.isFraud,
            fraudProbability: prediction.fraudProbability
          });
        }

        const created = await Transaction.insertMany(
          analyzed.map((tx) => ({ ...tx, user: req.user._id }))
        );
        fs.unlinkSync(req.file.path);

        return res.status(201).json({
          message: "CSV processed and transactions saved.",
          count: created.length
        });
      } catch (error) {
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        return res.status(500).json({ message: error.message });
      }
    });
};

export const downloadFraudReport = async (req, res) => {
  try {
    const fraudTransactions = await Transaction.find({
      isFraud: true,
      ...(req.user.role === "user" ? { user: req.user._id } : {})
    }).sort({ createdAt: -1 });

    const csv = buildFraudCSV(fraudTransactions);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=fraud-report.csv");
    return res.status(200).send(csv);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
