import express from "express";
import multer from "multer";
import {
  deleteTransaction,
  downloadFraudReport,
  getFraudTransactions,
  getTransactions,
  predictFraud,
  uploadCSV
} from "../controllers/transactionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/predict-fraud", protect, predictFraud);
router.get("/transactions", protect, getTransactions);
router.get("/fraud-transactions", protect, getFraudTransactions);
router.delete("/transaction/:id", protect, deleteTransaction);
router.post("/upload-csv", protect, upload.single("file"), uploadCSV);
router.get("/download-report", protect, downloadFraudReport);

export default router;
