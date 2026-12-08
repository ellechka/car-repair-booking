import express from 'express';
import {body, param} from 'express-validator';
import {
  getClosedDays,
  postClosedDay,
  deleteClosedDay,
} from '../controllers/closed-day-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken, requireRole} from '../../middlewares/authentication.js';

const adminClosedDayRouter = express.Router();

//require admin role for all closed day routes
adminClosedDayRouter.use(authenticateToken, requireRole('admin'));


adminClosedDayRouter.get('/', getClosedDays);

adminClosedDayRouter.post(
  '/',
  body('date').isDate({format: 'YYYY-MM-DD',strictMode: true}).withMessage('Invalid date format. Use YYYY-MM-DD.'),
  body('reason').trim().isString().notEmpty().isLength({min:1,max:255}).withMessage('Reason is required.'),
  validationErrors,
  postClosedDay
);

adminClosedDayRouter.delete(
  '/:date',
  param('date').isDate({format: 'YYYY-MM-DD',strictMode: true}).withMessage('Invalid date format. Use YYYY-MM-DD.'),
  validationErrors,
  deleteClosedDay
);

export default adminClosedDayRouter;
