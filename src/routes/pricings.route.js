const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const pricingsController=require("../controllers/pricings.controller")

router.post("/rooms/:roomId/seasonal-price",[auth,role(['admin','manger']),id],asyncHandler(pricingsController.addPrice))

router.put("/discounts/:discountId",[auth,role(['admin']),id],asyncHandler(pricingsController.updateDiscount));

router.delete("/discounts/:discountId",[auth,role(['admin']),id],asyncHandler(pricingsController.removeDiscount));

router.get("/rooms/:roomId/calculate-price",asyncHandler(pricingsController.totalPricing));

module.exports=router