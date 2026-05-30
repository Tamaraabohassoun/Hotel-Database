const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const usersController=require("../controllers/users.controller")

router.get("/pofile",[auth],asyncHandler(usersController.getProfile))

router.put("/profile",[auth],asyncHandler(usersController.updateProfile))

router.get("/:id",[auth,role(["admin","manager"]),id],asyncHandler(usersController.getAllUser));

router.put("/:id/role",[auth,role(['admin']),id],asyncHandler(usersController.changeTheRole));

router.delete("/:id",[auth,role(['admin']),id],asyncHandler(usersController.removeUser));


module.exports=router