const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const bookingsController=require("../controllers/bookings.controller")

router.post("/:id/checkin",[auth,role(['receptionist','manager','admin']),id],asyncHandler(bookingsController.checkIn));

router.post("/:id/checkout",[auth,role(['receptionist','manager','admin']),id],asyncHandler(bookingsController.checkOut));

module.exports=router