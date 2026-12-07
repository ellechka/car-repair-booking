import express from 'express';
import {body, param} from 'express-validator';
import {
  getAllBookings,
  postBookingByAdmin,
  patchBookingByAdmin,
  deleteBookingByAdmin,
} from '../controllers/admin-booking-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken, requireRole} from '../../middlewares/authentication.js';

const BOOKING_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

const adminBookingRouter = express.Router();

/**
 * @api {get} /admin/bookings List all bookings
 * @apiName AdminGetBookings
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Only for users with role <code>admin</code>.
 *   booking_time is the shop's local time as text, e.g. <code>2026-12-10T10:00</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiSuccess {Object[]} bookings List of bookings.
 * @apiSuccess {Number} bookings.id Booking ID.
 * @apiSuccess {String} bookings.status Booking status.
 * @apiSuccess {Number} bookings.user_id Customer's user ID, or null for a guest.
 * @apiSuccess {Object} bookings.customer Customer's name, email and phone.
 * @apiSuccess {Object[]} bookings.items Booked services: id, service_id, service_name, price_cents,
 *   vehicle_description, booking_time, customer_notes.
 */
adminBookingRouter
  .route('/')
  .get(authenticateToken, requireRole('admin'), getAllBookings);

/**
 * @api {post} /admin/bookings Create a booking
 * @apiName AdminPostBooking
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription For a registered customer give <code>user_id</code>, for a guest give <code>guest</code>.
 *   Prices come from the services table. Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiBody {Number} [user_id] Customer's user ID.
 * @apiBody {Object} [guest] Guest's details.
 * @apiBody {String} [guest.name] Guest's name.
 * @apiBody {String} [guest.email] Guest's email.
 * @apiBody {String} [guest.phone] Guest's phone.
 * @apiBody {Object[]} items Booked services, at least one.
 * @apiBody {Number} items.service_id Service ID.
 * @apiBody {String} items.booking_time Date and time, e.g. "2026-12-10 10:00:00".
 * @apiBody {String} items.vehicle_description Vehicle, e.g. "Toyota Corolla ABC-123".
 * @apiBody {String} [items.customer_notes] Notes.
 * @apiBody {String="scheduled","in_progress","completed","cancelled"} [status=scheduled] Booking status.
 *
 * @apiSuccess (201 Created) {String} message Confirmation message.
 * @apiSuccess (201 Created) {Number} bookingId ID of the new booking.
 *
 * @apiUse ValidationError
 */
adminBookingRouter
  .route('/')
  .post(
    authenticateToken,
    requireRole('admin'),
    body('user_id').optional({values: 'null'}).isInt({min: 1}).toInt(),
    body('guest.name').optional().trim().isLength({min: 1, max: 100}),
    body('guest.email').optional().trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('guest.phone').optional().trim().isLength({min: 7, max: 20}),
    body('items').isArray({min: 1}).withMessage('Items must be an array with at least one item'),
    body('items.*.service_id').isInt({min: 1}).toInt(),
    body('items.*.booking_time').isISO8601().withMessage('Booking time must be a valid date'),
    body('items.*.vehicle_description').trim().isString().isLength({min: 1, max: 200}),
    body('items.*.customer_notes').isString().isLength({max: 500}).optional({nullable: true}),
    body('status').optional().isIn(BOOKING_STATUSES).withMessage(`must be one of ${BOOKING_STATUSES.join(', ')}`),
    validationErrors,
    postBookingByAdmin
  );

/**
 * @api {patch} /admin/bookings/:id Update a booking
 * @apiName AdminPatchBooking
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Updates the status, the guest's details (guest bookings only) and the booked services.
 *   Changing a service sets its current price, otherwise the old price is kept.
 *   Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Booking ID.
 *
 * @apiBody {String="scheduled","in_progress","completed","cancelled"} status Booking status.
 * @apiBody {Object} [guest] Guest's name, email and phone.
 * @apiBody {Object[]} items Every booked service of the booking.
 * @apiBody {Number} items.id Booking item ID.
 * @apiBody {Number} items.service_id Service ID.
 * @apiBody {String} items.booking_time Date and time, e.g. "2026-12-10 10:00:00".
 * @apiBody {String} items.vehicle_description Vehicle.
 * @apiBody {String} [items.customer_notes] Notes.
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiSuccess {Number} bookingId Booking ID.
 *
 * @apiUse ValidationError
 * @apiError (404 Not Found) BookingNotFound No booking with this ID.
 */
adminBookingRouter
  .route('/:id')
  .patch(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).withMessage('must be a positive integer'),
    body('status').isIn(BOOKING_STATUSES).withMessage(`must be one of ${BOOKING_STATUSES.join(', ')}`),
    body('guest.name').optional().trim().isLength({min: 1, max: 100}),
    body('guest.email').optional().trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('guest.phone').optional().trim().isLength({min: 7, max: 20}),
    body('items').isArray().withMessage('Items must be an array'),
    body('items.*.id').isInt({min: 1}).toInt(),
    body('items.*.service_id').isInt({min: 1}).toInt(),
    body('items.*.booking_time').isISO8601().withMessage('Booking time must be a valid date'),
    body('items.*.vehicle_description').trim().isString().isLength({min: 1, max: 200}),
    body('items.*.customer_notes').isString().isLength({max: 500}).optional({nullable: true}),
    validationErrors,
    patchBookingByAdmin
  );

/**
 * @api {delete} /admin/bookings/:id Delete a booking
 * @apiName AdminDeleteBooking
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Deletes the booking and its booked services. Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Booking ID.
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiError (404 Not Found) BookingNotFound No booking with this ID.
 */
adminBookingRouter
  .route('/:id')
  .delete(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).withMessage('must be a positive integer'),
    validationErrors,
    deleteBookingByAdmin
  );

export default adminBookingRouter;
