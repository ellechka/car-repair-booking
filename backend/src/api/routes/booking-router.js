import express from 'express';
import {body} from 'express-validator';
import {postBooking} from '../controllers/booking-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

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
 * @apiBody {String{1..200}} items.vehicle_description Free-text vehicle, e.g. "Toyota Corolla (ABC-123)". Required if no vehicle_id is given.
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

bookingRouter
  .route('/')
  .post(
    body('items').isArray({ min: 1 }).withMessage('Items must be an array with at least one item'),
    body('items.*.service_id').isInt({ min: 1 }).toInt(),
    body('items.*.booking_time').isISO8601({strict: true}).withMessage('Booking time must be a valid date')
    .custom((value) => new Date(value) > new Date()).withMessage('Booking time must be in the future'), // ISO 8601 = YYYY-MM-DDT HH:mm:ss so date and time. strict rejects dates like feb 30th
    body('items.*.vehicle_description').trim().isString().isLength({ min: 1, max: 200 }),
    body('items.*.customer_notes') .isString().isLength({ max: 500 }).optional({ nullable: true }),
    body('guest.name').trim().isString().isLength({ min: 1, max: 100 }),
    body('guest.email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('guest.phone').trim().isString().isLength({min: 7, max: 20 }), // according to google, shortes possible number in EU is 7 digits, longest 20
    body('items.*')
    .custom((item) => item.vehicle_id || item.vehicle_description)
    .withMessage('vehicle_id or vehicle_description required'),
    validationErrors,
    postBooking
  );

  export default bookingRouter;
