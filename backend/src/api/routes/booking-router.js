import express from 'express';
import {body, param, query} from 'express-validator';
import {
  getBookings,
  postBooking,
  getSlots,
  patchBookingItem,
} from '../controllers/booking-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {
  authenticateToken,
  optionalAuth,
  requireRole,
} from '../../middlewares/authentication.js';
import {getClosedReason} from '../models/holiday-model.js';
import {BAYS} from '../../utils/slots.js';

const BOOKING_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

const onTheHour = /^\d{4}-\d{2}-\d{2} \d{2}:00:00$/; // 'YYYY-MM-DD HH:00:00', slots start on whole hours

const bookingRouter = express.Router();

/**
 * @api {post} /bookings Create a booking
 * @apiName PostBooking
 * @apiGroup Bookings
 * @apiVersion 1.0.0
 * @apiDescription Creates a booking from a cart with one or more items.
 *   Works without login (guest booking). Prices are always taken from the
 *   database; any <code>price_cents</code> sent by the client is ignored.
 *
 * @apiBody {Object} guest Customer contact details.
 * @apiBody {String{1..100}} guest.name Customer name.
 * @apiBody {String} guest.email Customer email address. It is trimmed and stored in lowercase.
 * @apiBody {String{7..20}} guest.phone Customer phone number.
 * @apiBody {Object[]} items Cart items, at least one.
 * @apiBody {Number} items.service_id ID of an active service.
 * @apiBody {String} items.booking_time Date and time, ISO 8601, e.g. "2026-12-03 09:00:00".
 * @apiBody {Number} [items.vehicle_id] ID of a saved vehicle owned by the authenticated user. Required if no vehicle_description is given.
 * @apiBody {String{1..200}} [items.vehicle_description] Free-text vehicle, e.g. "Toyota Corolla (ABC-123)". Required if no vehicle_id is given.
 * @apiBody {String{0..500}} [items.customer_notes] Optional customer notes.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "guest": {
 *        "name": "John Doe",
 *        "email": "john.doe@example.com",
 *        "phone": "123456789"§
 *      },
 *      "items": [
 *        {
 *          "service_id": 1,
 *          "booking_time": "2026-12-03 09:00:00",
 *          "vehicle_description": "Toyota Camry",
 *          "customer_notes": "Please be careful with the paint."
 *        }
 *      ]
 *     }
 *
 * @apiSuccess (201 Created) {String} message Confirmation message.
 * @apiSuccess (201 Created) {Number} bookingId ID of the new booking.
 * @apiSuccessExample {json} 201 Created:
 *     {
 *       "message": "Booking created successfully",
 *       "bookingId": 1
 *     }
 *
 * @apiUse ValidationError
 * @apiError (400 Bad Request) UnknownService
 * @apiErrorExample {json} 400 Bad Request:
 *     {
 *       "error":{message: "Service with ID 999 not found",
 *       "status": 400}
 *     }
 */

/**
 * @api {get} /bookings List bookings
 * @apiName GetBookings
 * @apiGroup Bookings
 * @apiVersion 1.0.0
 * @apiDescription Lists bookings with their items, ordered by booking time.
 *   With <code>date</code>, only the items on that day are returned (the employee
 *   day grid). Only for users with role <code>employee</code> or <code>admin</code>.
 *   The customer is the registered user, or the guest details for guest bookings.
 *
 * @apiUse TokenHeader
 * @apiQuery {String} [date] Only items on this day, as <code>YYYY-MM-DD</code>.
 *
 * @apiSuccess {Object[]} bookings List of bookings.
 * @apiSuccess {Number} bookings.id Booking ID.
 * @apiSuccess {Object} bookings.customer Customer contact details.
 * @apiSuccess {String} bookings.customer.name Customer name.
 * @apiSuccess {String} bookings.customer.phone Customer phone number, or <code>null</code>.
 * @apiSuccess {Object[]} bookings.items Booked services, one job each.
 * @apiSuccess {Number} bookings.items.id Booking item ID, used by <code>PATCH /bookings/items/:id</code>.
 * @apiSuccess {String="scheduled","in_progress","completed","cancelled"} bookings.items.status Job status.
 * @apiSuccess {Number} bookings.items.bay Bay the job is assigned to, or <code>null</code> if not assigned yet.
 * @apiSuccess {Number} bookings.items.hours Job length in whole hours.
 * @apiSuccess {String} bookings.items.service_name Service name.
 * @apiSuccess {String} bookings.items.vehicle_description Vehicle description.
 * @apiSuccess {String} bookings.items.booking_time Booking date and time.
 * @apiSuccess {String} bookings.items.customer_notes Customer notes, or <code>null</code>.
 * @apiSuccessExample {json} 200 OK:
 *     [
 *       {
 *         "id": 1,
 *         "customer": {"name": "John Doe", "phone": "123456789"},
 *         "items": [
 *           {
 *             "id": 11,
 *             "status": "in_progress",
 *             "bay": 1,
 *             "hours": 1,
 *             "service_name": "Oil change",
 *             "vehicle_description": "Toyota Camry",
 *             "booking_time": "2026-12-03T07:00:00.000Z",
 *             "customer_notes": null
 *           }
 *         ]
 *       }
 *     ]
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */

/**
 * @api {patch} /bookings/items/:id Update a booking item
 * @apiName PatchBookingItem
 * @apiGroup Bookings
 * @apiVersion 1.0.0
 * @apiDescription Changes the status and/or the bay of one job (booking item).
 *   Send only the fields to change. Only for users with role
 *   <code>employee</code> or <code>admin</code>. Rules:
 *   a job can be <code>in_progress</code> only when it has a bay, and a bay holds
 *   one active (not cancelled) job at a time.
 *
 * @apiUse TokenHeader
 * @apiParam {Number} id Booking item ID.
 * @apiBody {String="scheduled","in_progress","completed","cancelled"} [status] New status.
 * @apiBody {Number} [bay] Bay number 1–2, or <code>null</code> to unassign.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "bay": 1,
 *       "status": "in_progress"
 *     }
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiSuccess {Number} bookingItemId ID of the updated item.
 * @apiSuccess {String} [status] The status sent, if any.
 * @apiSuccess {Number} [bay] The bay sent, if any.
 * @apiSuccessExample {json} 200 OK:
 *     {
 *       "message": "Booking item updated",
 *       "bookingItemId": 11,
 *       "status": "in_progress",
 *       "bay": 1
 *     }
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiError (404 Not Found) BookingItemNotFound No booking item with this ID.
 * @apiErrorExample {json} 404 Not Found:
 *     {
 *       "error": {
 *         "message": "Booking item with ID 999 not found",
 *         "status": 404
 *       }
 *     }
 * @apiError (409 Conflict) NoBay The job would be <code>in_progress</code> without a bay.
 * @apiErrorExample {json} 409 Conflict, no bay:
 *     {
 *       "error": {
 *         "message": "Assign a bay before starting the job",
 *         "status": 409
 *       }
 *     }
 * @apiError (409 Conflict) BayTaken Another active job uses the bay at an overlapping time.
 * @apiErrorExample {json} 409 Conflict, bay taken:
 *     {
 *       "error": {
 *         "message": "Bay 1 is already booked at 10:00",
 *         "status": 409
 *       }
 *     }
 */

bookingRouter.route('/items/:id').patch(
  authenticateToken,
  requireRole('employee', 'admin'),
  param('id').isInt({min: 1}).toInt(),
  body('status')
    .optional()
    .isIn(BOOKING_STATUSES)
    .withMessage(`Status must be one of: ${BOOKING_STATUSES.join(', ')}`),
  body('bay')
    .optional({values: 'null'})
    .isInt({min: 1, max: BAYS})
    .withMessage(`must be a bay number 1-${BAYS}, or null`)
    .toInt(),
  validationErrors,
  patchBookingItem
);

bookingRouter
  .route('/')
  .get(
    authenticateToken,
    requireRole('employee', 'admin'),
    query('date').optional().isDate({format: 'YYYY-MM-DD', strict: true}),
    validationErrors,
    getBookings
  )
  .post(
    optionalAuth,
    body('items')
      .isArray({min: 1})
      .withMessage('Items must be an array with at least one item'),
    body('items.*.service_id').isInt({min: 1}).toInt(),
    body('items.*.booking_time')
      .isISO8601({strict: true})
      .matches(onTheHour)
      .withMessage(
        'Booking time must be on the hour, e.g. 2026-12-28 13:00:00'
      ),
    body('items.*.vehicle_id')
      .optional()
      .isInt({min: 1})
      .withMessage('must be a positive vehicle ID')
      .toInt(),
    body('items.*.vehicle_description')
      .optional()
      .trim()
      .isString()
      .isLength({min: 1, max: 200}),
    body('items.*.customer_notes')
      .isString()
      .isLength({max: 500})
      .optional({nullable: true}),
    body('guest.name')
      .if((value, {req}) => !req.headers['authorization'])
      .trim()
      .isString()
      .isLength({min: 1, max: 100}),
    body('guest.email')
      .if((value, {req}) => !req.headers['authorization'])
      .trim()
      .customSanitizer((value) => value.toLowerCase())
      .isEmail()
      .withMessage('must be a valid email'),
    body('guest.phone')
      .if((value, {req}) => !req.headers['authorization'])
      .trim()
      .isString()
      .isLength({min: 7, max: 20}), // according to google, shortes possible number in EU is 7 digits, longest 20
    body('items.*.booking_time').custom(async (value) => {
      const closedReason = await getClosedReason(value);
      if (closedReason) {
        throw new Error(`Booking time is not allowed: ${closedReason}`);
      }
      return true;
    }),
    // Every booking item must identify its vehicle through either supported path.
    body('items.*')
      .custom((item) =>
        item.vehicle_id ||
        (typeof item.vehicle_description === 'string' &&
          item.vehicle_description.trim().length > 0)
      )
      .withMessage('vehicle_id or vehicle_description required'),
    validationErrors,
    postBooking
  );

/**
 * @api {get} /bookings/slots?date=:date&service_id=:service_id List free start times
 * @apiName GetBookingSlots
 * @apiGroup Bookings
 * @apiVersion 1.0.0
 * @apiDescription Lists the hours a service can start on a day. The shop is open
 *   Mon–Sat 8–20 with two bays, so an hour is full when two cars are booked in it.
 *   A service takes its duration rounded up to whole hours and must end by 20:00.
 *   Same-day bookings must start at least 2 hours from now (Helsinki time).
 *   Sundays and Finnish public holidays return an empty list and the reason.
 *   Public, no login needed.
 *
 * @apiQuery {String} date Day as <code>YYYY-MM-DD</code>.
 * @apiQuery {Number} service_id ID of an active service.
 *
 * @apiSuccess {Number[]} slots Free start hours, e.g. <code>13</code> means 13:00.
 * @apiSuccess {String} closedReason Why the shop is closed that day, or <code>null</code>.
 * @apiSuccessExample {json} 200 OK, open day:
 *     {
 *       "slots": [8, 9, 10, 11, 12, 14, 15, 16, 17],
 *       "closedReason": null
 *     }
 * @apiSuccessExample {json} 200 OK, closed day:
 *     {
 *       "slots": [],
 *       "closedReason": "We are closed on Jouluaatto"
 *     }
 *
 * @apiUse ValidationError
 * @apiError (404 Not Found) ServiceNotFound No active service with this ID.
 * @apiErrorExample {json} 404 Not Found:
 *     {
 *       "error": {
 *         "message": "Service with ID 999 not found or is not active",
 *         "status": 404
 *       }
 *     }
 */
bookingRouter.get(
  '/slots',
  query('date').isDate({format: 'YYYY-MM-DD', strict: true}),
  query('service_id').isInt({min: 1}).toInt(),
  validationErrors,
  getSlots
);

export default bookingRouter;
