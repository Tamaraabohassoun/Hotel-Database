const Room = require("../models/Room");
const Booking = require("../models/Booking");

class RoomsController {
    
    createRoom = async (req, res) => {
        const { roomNumber, type, pricePerNight, capacity, amenities, images } = req.body;

        const exists = await Room.findOne({ roomNumber });
        if (exists) return res.status(400).json({ message: "Room number already exists" });

        const room = await Room.create({ roomNumber, type, pricePerNight, capacity, amenities, images });

        return res.status(201).json({ message: "Room created successfully", room });
    };

    
    updateRoom = async (req, res) => {
        const { pricePerNight, amenities, status, capacity } = req.body;

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            { pricePerNight, amenities, status, capacity },
            { new: true, runValidators: true }
        );

        if (!room) return res.status(404).json({ message: "Room not found" });

        return res.status(200).json({ message: "Room updated successfully", room });
    };

    
    removeRoom = async (req, res) => {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: "Room not found" });

        const futureBooking = await Booking.findOne({
            room: room._id,
            status: { $in: ["pending", "confirmed"] },
            checkOutDate: { $gte: new Date() },
        });

        if (futureBooking) {
            return res.status(400).json({ message: "Cannot delete room with upcoming bookings" });
        }

        await room.deleteOne();

        return res.status(200).json({ message: "Room deleted successfully" });
    };

    
    getAllRooms = async (req, res) => {
        const { type, capacity, checkIn, checkOut } = req.query;

        const filter = {};
        if (type) filter.type = type;
        if (capacity) filter.capacity = { $gte: Number(capacity) };

        let rooms = await Room.find(filter);

        
        if (checkIn && checkOut) {
            const checkInDate = new Date(checkIn);
            const checkOutDate = new Date(checkOut);

            const bookedRoomIds = await Booking.distinct("room", {
                status: { $in: ["pending", "confirmed"] },
                checkInDate: { $lt: checkOutDate },
                checkOutDate: { $gt: checkInDate },
            });

            rooms = rooms.filter(
                (r) => !bookedRoomIds.some((id) => id.toString() === r._id.toString())
            );
        }

        return res.status(200).json({ count: rooms.length, rooms });
    };

    
    getOneRoom = async (req, res) => {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: "Room not found" });

        return res.status(200).json({ room });
    };

    
    updateStatusOfRoom = async (req, res) => {
        const { status } = req.body;

        const allowed = ["available", "maintenance", "cleaning"];
        if (!allowed.includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!room) return res.status(404).json({ message: "Room not found" });

        return res.status(200).json({ message: "Room status updated", room });
    };
}

module.exports = new RoomsController();
