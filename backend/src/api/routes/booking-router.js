import express from 'express';
import {body} from 'express-validator';
import {postBooking} from '../controllers/booking-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const bookingRouter = express.Router();

bookingRouter
  .route('/')
  .post(
    body('items').isArray({ min: 1 }).withMessage('Items must be an array with at least one item'),
    body('items.*.service_id').isInt({ min: 1 }).toInt(),
    body('items.*.booking_time').isISO8601({strict: true}).withMessage('Booking time must be a valid date'), // ISO 8601 = YYYY-MM-DDT HH:mm:ss so date and time. strict rejects dates like feb 30th
    body('items.*.vehicle_description').isString().isLength({ max: 200 }).optional({ nullable: true }),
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
