import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    cardHolderName: {
      type: String,
      required: true
    },
    cardNumber: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    location: {
      type: String,
      required: true
    },
    deviceType: {
      type: String,
      required: true
    },
    transactionType: {
      type: String,
      required: true
    },
    isFraud: {
      type: Boolean,
      default: false
    },
    fraudProbability: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
