import Booking from "../models/Booking.js";
import Service from "../models/Service.js";


export const createBooking = async (req, res) => {
  try {
    const { customer, dateTime, services } = req.body;

    if (!customer || !dateTime || !services || services.length === 0) {
      return res.status(400).json({ message: "Missing required booking fields" });
    }

    let totalPrice = 0;
    const serviceSnapshots = [];

    for (let item of services) {
      const service = await Service.findById(item.serviceId);
      if (!service) {
        return res.status(404).json({ message: `Service not found: ${item.serviceId}` });
      }

      const quantity = item.quantity || 1;
      const snapshot = {
        serviceId: service._id,
        quantity,
        price: service.price,     
        duration: service.duration 
      };

      totalPrice += service.price * quantity;
      serviceSnapshots.push(snapshot);
    }

    const booking = new Booking({
      customer,
      dateTime: new Date(dateTime),
      services: serviceSnapshots,
      totalPrice
    });

    const saved = await booking.save();

    await saved.populate("services.serviceId");

    res.status(201).json(saved);
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getBookings = async (req, res) => {
  try {
    const { customer, service, startDate, endDate } = req.query;
    const filter = {};

    if (customer) {
      filter["customer.name"] = { $regex: customer, $options: "i" };
    }

    if (service) {
      filter["services.serviceId"] = service;
    }

    if (startDate && endDate) {
      filter.dateTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };         
    }

    const bookings = await Booking.find(filter).populate("services.serviceId");
    res.json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).json({ message: error.message });
  }
};


export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(
      id,
      { status: "cancelled" },
      { new: true }
    ).populate("services.serviceId");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ message: error.message });
  }
};
