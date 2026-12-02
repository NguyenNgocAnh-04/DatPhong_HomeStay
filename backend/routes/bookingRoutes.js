import express from "express";
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  getBookingStats,
} from "../controllers/bookingController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

// "/stats" phải đặt trước "/:id"
router.get("/stats", protect, adminOnly, getBookingStats);

router.route("/").post(protect, createBooking).get(protect, getBookings);

router
  .route("/:id")
  .get(protect, getBookingById)
  .patch(protect, updateBookingStatus);

export default router;
