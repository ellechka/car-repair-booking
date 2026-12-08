import express from 'express';
import {query} from 'express-validator';
import {getHolidays} from '../controllers/holiday-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {getClosedDays} from '../controllers/closed-day-controller.js';

const holidayRouter = express.Router();

/**
 * @api {get} /holidays?year=:year List public holidays
 * @apiName GetHolidays
 * @apiGroup Holidays
 * @apiVersion 1.0.0
 * @apiDescription Lists Finnish public holidays for a year. The shop is closed on these days
 *   and on Sundays, and bookings for them are rejected. Data comes from the
 *   <a href="https://date.nager.at">Nager.Date</a> API and is cached per year.
 *   Public, no login needed.
 *
 * @apiQuery {Number{2000-2100}} year Year to list holidays for.
 *
 * @apiSuccess {Object[]} holidays List of holidays, ordered by date.
 * @apiSuccess {String} holidays.date Date as <code>YYYY-MM-DD</code>.
 * @apiSuccess {String} holidays.localName Finnish name of the holiday.
 * @apiSuccess {String} holidays.name English name of the holiday.
 * @apiSuccessExample {json} 200 OK:
 *     [
 *       {
 *         "date": "2026-12-06",
 *         "localName": "Itsenäisyyspäivä",
 *         "name": "Independence Day"
 *       }
 *     ]
 *
 * @apiUse ValidationError
 * @apiError (502 Bad Gateway) HolidayApiUnavailable The Nager.Date API could not be reached.
 * @apiErrorExample {json} 502 Bad Gateway:
 *     {
 *       "error": {
 *         "message": "Holiday information is not available right now",
 *         "status": 502
 *       }
 *     }
 */

holidayRouter.get(
  '/',
  query('year').isInt({min: 2000, max: 2100}).toInt(),
  validationErrors,
  getHolidays
);

/**
 * @api {get} /holidays/closed-days List days the admin has closed the shop
 * @apiName GetClosedDays
 * @apiGroup Holidays
 * @apiVersion 1.0.0
 * @apiDescription Days closed by the admin, on top of Sundays and public holidays.
 *   Bookings for them are rejected. Public, no login needed.
 *
 * @apiSuccess {Object[]} closedDays List of closed days, ordered by date.
 * @apiSuccess {String} closedDays.date Date as <code>YYYY-MM-DD</code>.
 * @apiSuccess {String} closedDays.reason Reason shown to customers.
 */

holidayRouter.get(
  '/closed-days',
  getClosedDays
);

export default holidayRouter;
