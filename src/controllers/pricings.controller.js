const Room = require("../models/Room");
const PricingRule = require("../models/PricingRule");

class PricingsController {
    
    addPrice = async (req, res) => {
        const { roomId } = req.params;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Room not found" });

        const { name, season, discountType, percentage, fixedAmount, minNights, minBookingDaysAdvance, startDate, endDate } = req.body;

        const rule = await PricingRule.create({
            name,
            season,
            discountType,
            percentage,
            fixedAmount,
            minNights,
            minBookingDaysAdvance,
            startDate,
            endDate,
        });

        return res.status(201).json({ message: "Pricing rule added successfully", rule });
    };

    
    updateDiscount = async (req, res) => {
        const { discountId } = req.params;
        const { discountType, percentage, fixedAmount, minNights, minBookingDaysAdvance, active } = req.body;

        const rule = await PricingRule.findByIdAndUpdate(
            discountId,
            { discountType, percentage, fixedAmount, minNights, minBookingDaysAdvance, active },
            { new: true, runValidators: true }
        );

        if (!rule) return res.status(404).json({ message: "Discount rule not found" });

        return res.status(200).json({ message: "Discount updated successfully", rule });
    };

    removeDiscount = async (req, res) => {
        const { discountId } = req.params;

        const rule = await PricingRule.findByIdAndDelete(discountId);
        if (!rule) return res.status(404).json({ message: "Discount rule not found" });

        return res.status(200).json({ message: "Discount deleted successfully" });
    };

    
    totalPricing = async (req, res) => {
        const { roomId } = req.params;
        const { checkIn, checkOut } = req.query;

        if (!checkIn || !checkOut) {
            return res.status(400).json({ message: "checkIn and checkOut dates are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: "Room not found" });

        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);

        if (checkOutDate <= checkInDate) {
            return res.status(400).json({ message: "checkOut must be after checkIn" });
        }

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

        const finalPrice = Math.max(0, basePrice - totalDiscount);

        return res.status(200).json({
            room: room.roomNumber,
            nights,
            basePrice,
            totalDiscount: parseFloat(totalDiscount.toFixed(2)),
            finalPrice: parseFloat(finalPrice.toFixed(2)),
        });
    };
}

module.exports = new PricingsController();
