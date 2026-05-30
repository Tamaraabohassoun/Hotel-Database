const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const authController=require("../controllers/auth.controller")

router.post("/signup",asyncHandler(authController.signUp))

router.post("/login",asyncHandler(authController.login))

router.post("/logout",[auth],asyncHandler(authController.logout))

module.exports=router