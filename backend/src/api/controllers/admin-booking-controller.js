import {addBooking, updateBookingStatus} from '../models/booking-model.js';
import {findServiceById} from '../models/service-model.js';
import {findUserById} from '../models/admin-user-model.js';
import {
  listAllBookings,
  findBookingItem,
  updateGuestDetails,
  updateBookingItem,
  deleteBookingById,
} from '../models/admin-booking-model.js';

// get all bookings, including their items and customer details
const getAllBookings = async (req, res) => {
  res.json(await listAllBookings());
};

// create a new booking, either for a registered user or a guest
const postBookingByAdmin = async (req, res, next) => {
  if (req.body.user_id) {
    const customer = await findUserById(req.body.user_id);
    if (!customer) {
      const error = new Error(`User with ID ${req.body.user_id} not found`);
      error.status = 400;
      return next(error);
    }
  } else if (!req.body.guest?.name || !req.body.guest?.email || !req.body.guest?.phone) {
    const error = new Error('Give a customer, or the guest name, email and phone');
    error.status = 400;
    return next(error);
  }

  const items = [];
  for (const item of req.body.items) {
    const service = await findServiceById(item.service_id);
    if (!service) {
      const error = new Error(`Service with ID ${item.service_id} not found`);
      error.status = 400;
      return next(error);
    }
    items.push({
      service_id: service.id,
      price_cents: service.price_cents,
      vehicle_description: item.vehicle_description,
      booking_time: item.booking_time,
      customer_notes: item.customer_notes,
      hours: Math.ceil(service.duration_minutes / 60), // the service's duration in hours, for the time slot check
    });
  }

  const booking_id = await addBooking({
    user_id: req.body.user_id,
    guest_name: req.body.guest?.name,
    guest_email: req.body.guest?.email,
    guest_phone: req.body.guest?.phone,
    items,
  });

  // If the booking is created with a status other than "scheduled", update it accordingly
  if (req.body.status && req.body.status !== 'scheduled') {
    await updateBookingStatus(booking_id, req.body.status);
  }
  res.status(201).json({message: 'Booking created successfully', bookingId: booking_id});
};

// update a booking's status and its items, including guest details if applicable
const patchBookingByAdmin = async (req, res, next) => {
  const id = Number(req.params.id);

  const updated = await updateBookingStatus(id, req.body.status);
  if (!updated) {
    const error = new Error(`Booking with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }

  // Update guest details if provided
  if (req.body.guest) {
    await updateGuestDetails(id, {
      guest_name: req.body.guest.name,
      guest_email: req.body.guest.email,
      guest_phone: req.body.guest.phone,
    });
  }

  for (const item of req.body.items) {
    const existing = await findBookingItem(item.id, id);
    if (!existing) {
      const error = new Error(`Booking item with ID ${item.id} not found in booking ${id}`);
      error.status = 404;
      return next(error);
    }

    // If the service_id has changed, fetch the new service to get its price
    let price_cents = existing.price_cents;
    if (item.service_id !== existing.service_id) {
      const service = await findServiceById(item.service_id);
      if (!service) {
        const error = new Error(`Service with ID ${item.service_id} not found`);
        error.status = 400;
        return next(error);
      }
      price_cents = service.price_cents;
    }

    await updateBookingItem(item.id, id, {
      service_id: item.service_id,
      price_cents,
      booking_time: item.booking_time,
      vehicle_description: item.vehicle_description,
      customer_notes: item.customer_notes,
    });
  }

  res.json({message: 'Booking updated', bookingId: id});
};

// delete a booking by its ID
const deleteBookingByAdmin = async (req, res, next) => {
  const id = Number(req.params.id);
  const deleted = await deleteBookingById(id);
  if (!deleted) {
    const error = new Error(`Booking with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }
  res.json({message: 'Booking deleted successfully.'});
};

export {getAllBookings, postBookingByAdmin, patchBookingByAdmin, deleteBookingByAdmin};
