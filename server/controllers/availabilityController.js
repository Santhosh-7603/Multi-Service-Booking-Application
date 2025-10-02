import Service from "../models/Service.js";
import Booking from "../models/Booking.js";
import dayjs from "dayjs";

import isSameOrAfter from "dayjs/plugin/isSameOrAfter.js";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore.js";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);


const checkAvailability = async (req, res) => {
  const { serviceIds, date, time } = req.body;

  if (!serviceIds || !date || !time) {
    return res.status(400).json({ message: "Missing serviceIds, date or time" });
  }

  try {
    const results = [];

    for (let id of serviceIds) {
      const service = await Service.findById(id);
      if (!service) {
        results.push({ serviceId: id, available: false, reason: "Service not found" });
        continue;
      }

      const dayOfWeek = dayjs(date).day(); // 0=Sun
      if (!service.availability?.days?.includes(dayOfWeek)) {
        results.push({ serviceId: id, available: false, reason: "Not available on this day" });
        continue;
      }

      const start = service.availability?.start
        ? dayjs(`${date}T${service.availability.start}`)
        : dayjs(`${date}T00:00`);

      const end = service.availability?.end
        ? dayjs(`${date}T${service.availability.end}`)
        : dayjs(`${date}T23:59`);

      const requested = dayjs(`${date}T${time}`);
      const requestedEnd = requested.add(service.duration, "minute");

      if (!(requested.isSameOrAfter(start) && requestedEnd.isSameOrBefore(end))) {
        results.push({ serviceId: id, available: false, reason: "Outside working hours" });
        continue;
      }

      const bookings = await Booking.find({
        date,
        "services.serviceId": id
      });

      let overlap = false;
      for (let b of bookings) {
        const bookedStart = dayjs(`${b.date}T${b.time}`);
        const bookedEnd = bookedStart.add(
          b.services.find(s => s.serviceId.toString() === id.toString())?.duration || service.duration,
          "minute"
        );

        if (requested.isBefore(bookedEnd) && requestedEnd.isAfter(bookedStart)) {
          overlap = true;
          break;
        }
      }

      if (overlap) {
        results.push({ serviceId: id, available: false, reason: "Already booked" });
      } else {
        results.push({ serviceId: id, available: true });
      }
    }

    res.json({ availability: results });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export { checkAvailability };
