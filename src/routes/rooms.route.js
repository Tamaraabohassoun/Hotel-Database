const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const roomsController=require("../controllers/rooms.controller")

router.post("/",[auth,role(['admin','manager'])],asyncHandler(roomsController.createRoom));

router.put("/:id",[auth,role(['admin','manager']),id],asyncHandler(roomsController.updateRoom));

router.delete("/:id",[auth,role(['admin']),id],asyncHandler(roomsController.removeRoom));

router.get("/",asyncHandler(roomsController.getAllRooms))

router.get("/:id",[id],asyncHandler(roomsController.getOneRoom));

router.patch("/:id/status",[auth,role(['admin','manager','receptionist']),id],asyncHandler(roomsController.updateStatusOfRoom));

module.exports=router



