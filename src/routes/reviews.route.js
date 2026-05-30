const express=require("express");
const router=express.Router();
const id=require("../middlewares/id");
const auth=require("../middlewares/auth");
const role=require("../middlewares/role");
const asyncHandler=require("../utils/asyncHandler");
const reviewsController=require("../controllers/reviews.controller");


router.post("/bookings/:id/review",[auth,role(['guest']),id],asyncHandler(reviewsController.addReviewAfetrCheckOut));

router.get("/hotel/reviews",asyncHandler(reviewsController.showAllReviews));

router.delete("/reviews/:reviewId",[auth,role(['admin','guest']),id],asyncHandler(reviewsController.removeReview));

module.exports=router

