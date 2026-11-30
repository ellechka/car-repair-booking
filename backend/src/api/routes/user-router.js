import express from 'express';
import {body} from 'express-validator';
import {postUser} from '../controllers/user-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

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

export default userRouter;
