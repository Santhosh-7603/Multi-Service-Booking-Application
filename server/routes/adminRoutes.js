import express from "express";
import { loginAdmin, registerAdmin, logoutAdmin, getAdminProfile } from "../controllers/AdminController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/register", registerAdmin);
router.post("/logout", logoutAdmin);

router.get("/me", protectAdmin, getAdminProfile);

export default router;
