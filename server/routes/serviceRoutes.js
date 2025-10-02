import express from "express";
import { getServices, createService, updateService, deleteService } from "../controllers/serviceController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(getServices).post(protectAdmin, createService);

router.route("/:id").put(protectAdmin, updateService).delete(protectAdmin, deleteService);

export default router;
