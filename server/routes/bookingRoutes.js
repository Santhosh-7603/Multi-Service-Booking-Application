import express from "express";
import { createBooking, getBookings, cancelBooking } from "../controllers/bookingController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", createBooking);
router.get("/", protectAdmin, getBookings);
router.delete("/:id", protectAdmin, cancelBooking);

export default router;

