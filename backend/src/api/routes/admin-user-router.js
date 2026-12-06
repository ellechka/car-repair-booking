import express from 'express';
import {body, param, query} from 'express-validator';
import {getUsers, postUser, patchUser, deleteUser} from '../controllers/admin-user-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken, requireRole} from '../../middlewares/authentication.js';

const ROLES = ['customer', 'employee', 'admin'];

const adminUserRouter = express.Router();

/**
 * @api {get} /admin/users?role=:role List users by role
 * @apiName AdminGetUsers
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiQuery {String="customer","employee","admin"} role Which users to list.
 *
 * @apiSuccess {Object[]} users List of users (never the password).
 * @apiSuccess {Number} users.id User ID.
 * @apiSuccess {String} users.name Full name.
 * @apiSuccess {String} users.email Email address.
 * @apiSuccess {String} users.phone Phone number, or null.
 * @apiSuccess {String} users.role Role.
 * @apiSuccess {Number} users.is_active 1 = can log in, 0 = deactivated.
 * @apiSuccess {String} users.created_at When the account was created.
 *
 * @apiUse ValidationError
 */
adminUserRouter
  .route('/')
  .get(
    authenticateToken,
    requireRole('admin'),
    query('role').isIn(ROLES).withMessage(`must be one of ${ROLES.join(', ')}`),
    validationErrors,
    getUsers
  );

/**
 * @api {post} /admin/users Create a user
 * @apiName AdminPostUser
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Creates an employee, customer or admin account.
 *   Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiBody {String{1..120}} name Full name.
 * @apiBody {String} email Email address.
 * @apiBody {String{..40}} [phone] Phone number.
 * @apiBody {String{8..}} password Password, at least 8 characters.
 * @apiBody {String="customer","employee","admin"} role Role of the new user.
 *
 * @apiSuccess (201 Created) {Object} user The created user.
 *
 * @apiUse ValidationError
 * @apiError (409 Conflict) EmailTaken An account with this email already exists.
 */
adminUserRouter
  .route('/')
  .post(
    authenticateToken,
    requireRole('admin'),
    body('name').trim().isLength({min: 1, max: 120}).withMessage('required, max 120 characters'),
    body('email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('phone').optional({values: 'falsy'}).trim().isLength({max: 40}),
    body('password').isLength({min: 8}).withMessage('min. 8 characters'),
    body('role').isIn(ROLES).withMessage(`must be one of ${ROLES.join(', ')}`),
    validationErrors,
    postUser
  );

/**
 * @api {patch} /admin/users/:id Update a user
 * @apiName AdminPatchUser
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Updates the user's information, role and active status.
 *   The password is changed only if a new one is given.
 *   Admins cannot change their own role or deactivate themselves.
 *   A changed role takes effect when the user logs in again.
 *   Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id User ID.
 *
 * @apiBody {String{1..120}} name Full name.
 * @apiBody {String} email Email address.
 * @apiBody {String{..40}} [phone] Phone number.
 * @apiBody {String="customer","employee","admin"} role Role.
 * @apiBody {Boolean} is_active false = the user can no longer log in.
 * @apiBody {String{8..}} [password] New password, leave out to keep the old one.
 *
 * @apiSuccess {Object} user The updated user.
 *
 * @apiUse ValidationError
 * @apiError (404 Not Found) UserNotFound No user with this ID.
 */
adminUserRouter
  .route('/:id')
  .patch(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).withMessage('must be a positive integer'),
    body('name').trim().isLength({min: 1, max: 120}).withMessage('required, max 120 characters'),
    body('email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('phone').optional({values: 'falsy'}).trim().isLength({max: 40}),
    body('role').isIn(ROLES).withMessage(`must be one of ${ROLES.join(', ')}`),
    body('is_active').isBoolean({strict: true}).withMessage('must be true or false'),
    body('password').optional({values: 'falsy'}).isLength({min: 8}).withMessage('min. 8 characters'),
    validationErrors,
    patchUser
  );

/**
 * @api {delete} /admin/users/:id Delete a user
 * @apiName AdminDeleteUser
 * @apiGroup Admin
 * @apiVersion 1.0.0
 * @apiDescription Deletes the user with their vehicles, bookings and messages in one transaction.
 *   Admins cannot delete their own account. Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id User ID.
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiError (404 Not Found) UserNotFound No user with this ID.
 */
adminUserRouter
  .route('/:id')
  .delete(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).withMessage('must be a positive integer'),
    validationErrors,
    deleteUser
  );

export default adminUserRouter;
