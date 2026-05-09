import express from "express";
import { blockUser, getAdminStats, getUsers } from "../controllers/adminController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats", protect, authorizeRoles("admin"), getAdminStats);
router.get("/users", protect, authorizeRoles("admin"), getUsers);
router.patch("/block-user/:id", protect, authorizeRoles("admin"), blockUser);

export default router;
