import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

export const getAdminStats = async (_req, res) => {
  try {
    const [totalTransactions, fraudTransactions, totalUsers] = await Promise.all([
      Transaction.countDocuments(),
      Transaction.countDocuments({ isFraud: true }),
      User.countDocuments()
    ]);

    return res.status(200).json({
      totalUsers,
      totalTransactions,
      fraudTransactions,
      safeTransactions: totalTransactions - fraudTransactions
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getUsers = async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.isBlocked = true;
    await user.save();
    return res.status(200).json({ message: "User blocked successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
