const Booking = require("../models/Booking");
const CheckIn = require("../models/CheckIn");
const Room = require("../models/Room");
const User = require("../models/User");
const PricingRule = require("../models/PricingRule");

const calculateTotal = async (room, checkInDate, checkOutDate) => {
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const dayOfWeek = checkInDate.getDay();
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6;
    const daysInAdvance = Math.ceil((checkInDate - new Date()) / (1000 * 60 * 60 * 24));

    let basePrice = room.pricePerNight * nights;
    let totalDiscount = 0;

    const rules = await PricingRule.find({ active: true });

    for (const rule of rules) {
        const seasonMatch =
            (rule.season === "weekend" && isWeekend) ||
            (rule.season === "weekday" && !isWeekend) ||
            (rule.season === "high" && rule.startDate && rule.endDate &&
                checkInDate >= rule.startDate && checkInDate <= rule.endDate) ||
            (rule.season === "low" && rule.startDate && rule.endDate &&
                checkInDate >= rule.startDate && checkInDate <= rule.endDate);

        if (!seasonMatch) continue;
        if (nights < rule.minNights) continue;
        if (daysInAdvance < rule.minBookingDaysAdvance) continue;

        if (rule.discountType === "percentage") {
            totalDiscount += (basePrice * rule.percentage) / 100;
        } else if (rule.discountType === "fixed") {
            totalDiscount += rule.fixedAmount;
        }
    }

    return { nights, totalAmount: Math.max(0, parseFloat((basePrice - totalDiscount).toFixed(2))) };
};

class BookingsController {
    
    createNewBooking = async (req, res) => {
        const { roomId, checkInDate, checkOutDate, guestsCount } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Room not found" });

        if (room.status !== "available") {
            return res.status(400).json({ message: "Room is not available" });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (checkOut <= checkIn) {
            return res.status(400).json({ message: "checkOutDate must be after checkInDate" });
        }

        const overlap = await Booking.findOne({
            room: room._id,
            status: { $in: ["pending", "confirmed"] },
            checkInDate: { $lt: checkOut },
            checkOutDate: { $gt: checkIn },
        });

        if (overlap) return res.status(400).json({ message: "Room is already booked for these dates" });

        const { nights, totalAmount } = await calculateTotal(room, checkIn, checkOut);

        const booking = await Booking.create({
            guest: req._user._id,
            room: room._id,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            nights,
            guestsCount,
            totalAmount,
        });

        return res.status(201).json({ message: "Booking created successfully", booking });
    };

    getBookingForOneUser = async (req, res) => {
        const bookings = await Booking.find({ guest: req._user._id })
            .populate("room", "roomNumber type pricePerNight")
            .sort({ createdAt: -1 });

        return res.status(200).json({ count: bookings.length, bookings });
    };

    showSpecificBooking = async (req, res) => {
        const booking = await Booking.findById(req.params.id)
            .populate("room", "roomNumber type pricePerNight amenities images")
            .populate("guest", "fullName email phone");

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        
        const isOwner = booking.guest._id.toString() === req._user._id;
        const isPrivileged = ["admin", "manager", "receptionist"].includes(req._user.role);

        if (!isOwner && !isPrivileged) {
            return res.status(403).json({ message: "Access denied" });
        }

        return res.status(200).json({ booking });
    };

    
    updateBooking = async (req, res) => {
        const booking = await Booking.findById(req.params.id).populate("room");
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        const isOwner = booking.guest.toString() === req._user._id;
        if (!isOwner) return res.status(403).json({ message: "Access denied" });

        if (booking.status !== "pending") {
            return res.status(400).json({ message: "Only pending bookings can be updated" });
        }

        const { checkInDate, checkOutDate, roomId, guestsCount } = req.body;

        const checkIn = checkInDate ? new Date(checkInDate) : booking.checkInDate;
        const checkOut = checkOutDate ? new Date(checkOutDate) : booking.checkOutDate;

        if (checkOut <= checkIn) {
            return res.status(400).json({ message: "checkOutDate must be after checkInDate" });
        }

        let room = booking.room;
        if (roomId) {
            room = await Room.findById(roomId);
            if (!room) return res.status(404).json({ message: "Room not found" });
        }

        
        const overlap = await Booking.findOne({
            _id: { $ne: booking._id },
            room: room._id,
            status: { $in: ["pending", "confirmed"] },
            checkInDate: { $lt: checkOut },
            checkOutDate: { $gt: checkIn },
        });

        if (overlap) return res.status(400).json({ message: "Room is already booked for these dates" });

        const { nights, totalAmount } = await calculateTotal(room, checkIn, checkOut);

        booking.room = room._id;
        booking.checkInDate = checkIn;
        booking.checkOutDate = checkOut;
        booking.nights = nights;
        booking.totalAmount = totalAmount;
        if (guestsCount) booking.guestsCount = guestsCount;

        await booking.save();

        return res.status(200).json({ message: "Booking updated successfully", booking });
    };

    
    removeBooking = async (req, res) => {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        const isOwner = booking.guest.toString() === req._user._id;
        const isPrivileged = ["admin", "manager"].includes(req._user.role);

        if (!isOwner && !isPrivileged) return res.status(403).json({ message: "Access denied" });

        if (booking.status === "cancelled") {
            return res.status(400).json({ message: "Booking is already cancelled" });
        }

        if (booking.status === "completed") {
            return res.status(400).json({ message: "Cannot cancel a completed booking" });
        }

        const { cancellationReason } = req.body;

        
        const daysUntilCheckIn = Math.ceil((booking.checkInDate - new Date()) / (1000 * 60 * 60 * 24));
        const cancellationFee = daysUntilCheckIn <= 2 ? parseFloat((booking.totalAmount * 0.2).toFixed(2)) : 0;

        booking.status = "cancelled";
        booking.cancellationDate = new Date();
        booking.cancellationReason = cancellationReason || "No reason provided";

        await booking.save();

        return res.status(200).json({
            message: "Booking cancelled successfully",
            cancellationFee,
            booking,
        });
    };

    
    changeStatusForBooking = async (req, res) => {
        const { status } = req.body;

        const allowed = ["pending", "confirmed", "completed", "cancelled"];
        if (!allowed.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        return res.status(200).json({ message: "Booking status updated", booking });
    };

    checkIn = async (req, res) => {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        if (booking.status !== "confirmed") {
            return res.status(400).json({ message: "Booking must be confirmed before check-in" });
        }

        const alreadyCheckedIn = await CheckIn.findOne({ booking: booking._id });
        if (alreadyCheckedIn) return res.status(400).json({ message: "Already checked in" });

        const { assignedRoomId, depositAmount } = req.body;

        
        const roomId = assignedRoomId || booking.room;
        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Assigned room not found" });

        const checkInRecord = await CheckIn.create({
            booking: booking._id,
            assignedRoom: room._id,
            depositAmount: depositAmount || 0,
            actualCheckIn: new Date(),
        });

        
        await Room.findByIdAndUpdate(room._id, { status: "booked" });

        return res.status(201).json({ message: "Check-in recorded successfully", checkIn: checkInRecord });
    };

    
    checkOut = async (req, res) => {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        const checkInRecord = await CheckIn.findOne({ booking: booking._id });
        if (!checkInRecord) return res.status(400).json({ message: "No check-in record found" });

        if (checkInRecord.actualCheckOut) {
            return res.status(400).json({ message: "Already checked out" });
        }

        const { restaurant = 0, spa = 0, minbar = 0, damageFees = 0 } = req.body;

        const extraTotal = restaurant + spa + minbar;
        const grandTotal = booking.totalAmount + extraTotal + damageFees;
        const refundedAmount = Math.max(0, checkInRecord.depositAmount - grandTotal);

        checkInRecord.actualCheckOut = new Date();
        checkInRecord.extraServicesBill = { restaurant, spa, minbar };
        checkInRecord.damageFees = damageFees;
        checkInRecord.refundedAmount = refundedAmount;
        await checkInRecord.save();

        
        booking.status = "completed";
        await booking.save();

        await Room.findByIdAndUpdate(checkInRecord.assignedRoom, { status: "cleaning" });

        
        await User.findByIdAndUpdate(booking.guest, { $inc: { previousBooking: 1, layaltyPoints: 10 } });

        return res.status(200).json({
            message: "Check-out completed successfully",
            summary: {
                roomCharges: booking.totalAmount,
                extraServices: extraTotal,
                damageFees,
                grandTotal: parseFloat(grandTotal.toFixed(2)),
                depositPaid: checkInRecord.depositAmount,
                refundedAmount: parseFloat(refundedAmount.toFixed(2)),
            },
            checkIn: checkInRecord,
        });
    };
}

module.exports = new BookingsController();
