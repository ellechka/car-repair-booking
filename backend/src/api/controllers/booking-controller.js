import {
  addBooking,
  listBookings,
  updateBookingItem,
  fetchDailyBookings,
} from '../models/booking-model.js';
import {listServices, findServiceById} from '../models/service-model.js';
import {findVehicleById} from '../models/vehicle-model.js';
import {getClosedReason} from '../models/holiday-model.js';
import {freeStarts, earliestStart} from '../../utils/slots.js';

const postBooking = async (req, res, next) => {
  const services = await listServices();

  const items = [];
  for (const item of req.body.items) {
    const service = services.find((s) => s.id === item.service_id); // Find the service by ID from the list of services, price comes from the DB not from clien.
    if (!service) {
      const error = new Error(`Service with ID ${item.service_id} not found`);
      error.status = 400;
      return next(error);
    }

    let vehicle;
    try {
      vehicle = await resolveBookingVehicle(
        item,
        res.locals.user?.id,
        findVehicleById
      );
    } catch (error) {
      return next(error);
    }

    // Prices and saved vehicle details are resolved on the server.
    items.push({
      service_id: service.id,
      price_cents: service.price_cents,
      ...vehicle,
      booking_time: item.booking_time,
      customer_notes: item.customer_notes,
      hours: Math.ceil(service.duration_minutes / 60), // Calculate the duration in hours based on the service's duration in minutes
    });
  }

  // Add the booking to the database
  const booking_id = await addBooking({
    user_id: res.locals.user?.id, // set when a logged-in user books
    guest_name: req.body.guest?.name,
    guest_email: req.body.guest?.email,
    guest_phone: req.body.guest?.phone,
    items,
  });
  res
    .status(201)
    .json({message: 'Booking created successfully', bookingId: booking_id});
};

// Resolve profile vehicles server-side and keep manual vehicle details unchanged.
const resolveBookingVehicle = async (item, userId, lookupVehicle) => {
  if (!item.vehicle_id) {
    return {
      vehicle_id: null,
      vehicle_description: item.vehicle_description,
    };
  }

  if (!userId) {
    const error = new Error('You must be logged in to use a saved vehicle');
    error.status = 401;
    throw error;
  }

  const vehicle = await lookupVehicle(item.vehicle_id, userId);
  if (!vehicle) {
    const error = new Error('Saved vehicle not found');
    error.status = 404;
    throw error;
  }

  const vehicleName = [vehicle.make, vehicle.model, vehicle.year]
    .filter(Boolean)
    .join(' ');
  const plate = vehicle.plate ? ` (${vehicle.plate})` : '';

  return {
    vehicle_id: vehicle.id,
    vehicle_description: `${vehicleName}${plate}`,
  };
};

// List the logged-in user's own bookings (profile view)
const getMyBookings = async (req, res) => {
  res.json(await listBookings({userId: res.locals.user.id}));
};

// List all bookings by date (employee view)
const getBookings = async (req, res) => {
  res.json(await listBookings({date: req.query.date}));
};

const getSlots = async (req, res, next) => {
  const {date, service_id} = req.query;
  const closedReason = await getClosedReason(date);
  if (closedReason) {
    return res.json({slots: [], closedReason});
  }
  const service = await findServiceById(service_id);
  if (!service || !service.is_active) {
    const error = new Error(
      `Service with ID ${service_id} not found or is not active`
    );
    error.status = 404;
    return next(error);
  }
  const hours = Math.ceil(service.duration_minutes / 60);
  const bookings = await fetchDailyBookings(date);
  const slots = freeStarts(bookings, hours, earliestStart(date));
  res.json({slots, closedReason: null});
};

const patchBookingItem = async (req, res, next) => {
  const {id} = req.params;
  const {status, bay} = req.body;
  const updated = await updateBookingItem(id, {status, bay});
  if (!updated) {
    const error = new Error(`Booking item with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }
  res.json({message: 'Booking item updated', bookingItemId: id, status, bay});
};

export {
  postBooking,
  resolveBookingVehicle,
  getBookings,
  getMyBookings,
  getSlots,
  patchBookingItem,
};
