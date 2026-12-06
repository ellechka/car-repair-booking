import express from 'express';
import {body} from 'express-validator';
import {postUser, patchUser, patchPassword} from '../controllers/user-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken} from "../../middlewares/authentication.js";
import {getMyBookings} from '../controllers/booking-controller.js';

const userRouter = express.Router();

/**
 * @api {post} /users Register a new user
 * @apiName PostUser
 * @apiGroup Users
 * @apiVersion 1.0.0
 * @apiDescription Creates a new account. New users always get the <code>customer</code> role.
 *
 * @apiBody {String{1..120}} name Full name.
 * @apiBody {String} email Email address. It is trimmed and stored in lowercase.
 * @apiBody {String{..40}} [phone] Phone number.
 * @apiBody {String{8..}} password Password, at least 8 characters.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "name": "John Doe",
 *       "email": "john.doe@example.com",
 *       "phone": "+358401234567",
 *       "password": "secret123"
 *     }
 *
 * @apiSuccess (201 Created) {String} message Confirmation message.
 * @apiSuccess (201 Created) {Object} result Created user.
 * @apiSuccess (201 Created) {Number} result.id ID of the new user.
 * @apiSuccessExample {json} 201 Created:
 *     HTTP/1.1 201 Created
 *     {
 *       "message": "New user added.",
 *       "result": {"id": 5}
 *     }
 *
 * @apiUse ValidationError
 * @apiError (409 Conflict) EmailTaken An account with this email already exists.
 * @apiErrorExample {json} 409 Conflict:
 *     HTTP/1.1 409 Conflict
 *     {
 *       "error": {
 *         "message": "Email is already registered",
 *         "status": 409
 *       }
 *     }
 */
userRouter
  .route('/')
  .post(
    body('name').trim().isLength({min: 1, max: 120}).withMessage('required, max 120 characters'),
    body('email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('phone').optional({values: 'falsy'}).trim().isLength({max: 40}),
    body('password').isLength({min: 8}).withMessage('min. 8 characters'),
    validationErrors,
    postUser
  );

/**
 * @api {patch} /users/me Update current user's profile
 * @apiName PatchUser
 * @apiGroup Users
 * @apiVersion 1.0.0
 * @apiDescription Updates the profile information of the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiBody {String{1..120}} name User's full name.
 * @apiBody {String} email User's email address. It is trimmed and stored in lowercase.
 * @apiBody {String{..40}} [phone] User's phone number.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "name": "John Doe",
 *       "email": "john.doe@example.com",
 *       "phone": "+358401234567"
 *     }
 *
 * @apiSuccess {Object} user Updated user profile.
 * @apiSuccess {Number} user.id User ID.
 * @apiSuccess {String} user.name User's full name.
 * @apiSuccess {String} user.email User's email address.
 * @apiSuccess {String} user.phone User's phone number, or null.
 * @apiSuccess {String} user.role User's role.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     {
 *       "user": {
 *         "id": 5,
 *         "name": "John Doe",
 *         "email": "john.doe@example.com",
 *         "phone": "+358401234567",
 *         "role": "customer"
 *       }
 *     }
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiError (404 Not Found) UserNotFound The authenticated user was not found.
 * @apiError (409 Conflict) EmailTaken The email address is already registered.
 */

userRouter
  .route('/me')
  .patch(
    authenticateToken,
    body('name').trim().isLength({min: 1, max: 120})
      .withMessage('required, max 120 characters'),
    body('email').trim()
      .customSanitizer((value) => value.toLowerCase())
      .isEmail().withMessage('must be a valid email'),
    body('phone').trim().isLength({min: 1, max: 40})
      .withMessage('required, max 40 characters'),
    validationErrors,
    patchUser
  )

/**
 * @api {patch} /users/me/password Change current user's password
 * @apiName PatchUserPassword
 * @apiGroup Users
 * @apiVersion 1.0.0
 * @apiDescription Changes the password of the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiBody {String} currentPassword The user's current password.
 * @apiBody {String{8..}} newPassword The new password, at least 8 characters.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "currentPassword": "oldPassword123",
 *       "newPassword": "newPassword456"
 *     }
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "Password updated successfully."
 *     }
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiError (401 Unauthorized) InvalidCurrentPassword The current password is incorrect.
 * @apiErrorExample {json} 401 Unauthorized:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "error": {
 *         "message": "Current password is incorrect",
 *         "status": 401
 *       }
 *     }
 * @apiError (404 Not Found) UserNotFound The authenticated user was not found.
 */

userRouter
  .route('/me/password')
  .patch(
    authenticateToken,
    body('currentPassword').notEmpty().withMessage('required'),
    body('newPassword').isLength({ min: 8 }).withMessage('min. 8 characters'),
    validationErrors,
    patchPassword
  );

/**
 * @api {get} /users/me/bookings Get current user's bookings
 * @apiName GetMyBookings
 * @apiGroup Users
 * @apiVersion 1.0.0
 * @apiDescription Lists the bookings of the authenticated user with their items,
 *   ordered by booking time. The user ID is taken from the authentication token.
 *   The response has the same shape as <code>GET /bookings</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiSuccess {Object[]} bookings List of bookings.
 * @apiSuccess {Number} bookings.id Booking ID.
 * @apiSuccess {Object} bookings.customer Customer contact details.
 * @apiSuccess {String} bookings.customer.name Customer name.
 * @apiSuccess {String} bookings.customer.phone Customer phone number, or <code>null</code>.
 * @apiSuccess {Object[]} bookings.items Booked services, one job each.
 * @apiSuccess {Number} bookings.items.id Booking item ID.
 * @apiSuccess {String="scheduled","in_progress","completed","cancelled"} bookings.items.status Job status.
 * @apiSuccess {Number} bookings.items.bay Bay the job is assigned to, or <code>null</code>.
 * @apiSuccess {Number} bookings.items.hours Job length in whole hours.
 * @apiSuccess {String} bookings.items.service_name Service name.
 * @apiSuccess {String} bookings.items.vehicle_description Vehicle description.
 * @apiSuccess {String} bookings.items.booking_time Booking date and time.
 * @apiSuccess {String} bookings.items.customer_notes Customer notes, or <code>null</code>.
 *
 * @apiUse UnauthorizedError
 */

userRouter.route('/me/bookings').get(authenticateToken, getMyBookings);

export default userRouter;
