const Review = require("../models/Review");
const Booking = require("../models/Booking");

class ReviewsController {
    
    addReviewAfetrCheckOut = async (req, res) => {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        
        if (booking.guest.toString() !== req._user._id) {
            return res.status(403).json({ message: "Access denied" });
        }

        if (booking.status !== "completed") {
            return res.status(400).json({ message: "You can only review after checkout" });
        }

        const alreadyReviewed = await Review.findOne({ booking: booking._id });
        if (alreadyReviewed) return res.status(400).json({ message: "You already reviewed this booking" });

        const { cleanliness, service, location, valueForMoney, comment } = req.body;

        const review = await Review.create({
            booking: booking._id,
            guest: req._user._id,
            cleanliness,
            service,
            location,
            valueForMoney,
            comment,
        });

        return res.status(201).json({ message: "Review added successfully", review });
    };

    
    showAllReviews = async (req, res) => {
        const reviews = await Review.find()
            .populate("guest", "fullName")
            .populate({ path: "booking", populate: { path: "room", select: "roomNumber type" } })
            .sort({ createdAt: -1 });

        if (!reviews.length) return res.status(200).json({ averages: {}, reviews: [] });

        const fields = ["cleanliness", "service", "location", "valueForMoney"];
        const averages = {};

        for (const field of fields) {
            const sum = reviews.reduce((acc, r) => acc + r[field], 0);
            averages[field] = parseFloat((sum / reviews.length).toFixed(2));
        }

        return res.status(200).json({ count: reviews.length, averages, reviews });
    };

    
    removeReview = async (req, res) => {
        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ message: "Review not found" });

        const isOwner = review.guest.toString() === req._user._id;
        const isAdmin = req._user.role === "admin";

        if (!isOwner && !isAdmin) return res.status(403).json({ message: "Access denied" });

        await review.deleteOne();

        return res.status(200).json({ message: "Review deleted successfully" });
    };
}

module.exports = new ReviewsController();
