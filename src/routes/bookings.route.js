const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const bookingsController=require("../controllers/bookings.controller")

router.post("/",[auth],asyncHandler(bookingsController.createNewBooking));

router.get("/my",[auth],asyncHandler(bookingsController.getBookingForOneUser));

router.get("/:id",[auth,id],asyncHandler(bookingsController.showSpecificBooking));

router.put("/:id",[auth,id],asyncHandler(bookingsController.updateBooking));

router.delete("/:id",[auth,id],asyncHandler(bookingsController.removeBooking));

router.put("/:id/status",[auth,role(['admin','manager','receptionist']),id],asyncHandler(bookingsController.changeStatusForBooking));

module.exports=router

