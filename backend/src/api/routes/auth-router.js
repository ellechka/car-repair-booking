import express from 'express';
import {body} from 'express-validator';
import {getMe, postLogin} from '../controllers/auth-controller.js';
import {authenticateToken} from '../../middlewares/authentication.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const authRouter = express.Router();

/**
 * @api {post} /auth/login Log in
 * @apiName PostLogin
 * @apiGroup Auth
 * @apiVersion 1.0.0
 * @apiDescription Checks the email and password and returns the user with a JWT.
 * The token is valid for 24 hours. Send it in the <code>Authorization</code> header
 * as <code>Bearer &lt;token&gt;</code>.
 *
 * @apiBody {String} email Email address (case-insensitive).
 * @apiBody {String} password Password.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "email": "john.doe@example.com",
 *       "password": "secret123"
 *     }
 *
 * @apiUse UserObject
 * @apiSuccess {String} token JWT, valid for 24 hours.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     {
 *       "user": {
 *         "id": 5,
 *         "name": "John Doe",
 *         "email": "john.doe@example.com",
 *         "phone": "+358401234567",
 *         "role": "customer"
 *       },
 *       "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     }
 *
 * @apiUse ValidationError
 * @apiError (401 Unauthorized) InvalidCredentials The email or password is wrong, or the account is inactive.
 * @apiErrorExample {json} 401 Unauthorized:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "error": {
 *         "message": "Invalid email or password",
 *         "status": 401
 *       }
 *     }
 */
authRouter
  .route('/login')
  .post(
    body('email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('password').notEmpty().withMessage('required'),
    validationErrors,
    postLogin
  );

/**
 * @api {get} /auth/me Get current user
 * @apiName GetMe
 * @apiGroup Auth
 * @apiVersion 1.0.0
 * @apiDescription Returns the user decoded from the JWT. Use it to check that a stored token is still valid.
 * The data comes from the token, not from the database.
 *
 * @apiUse TokenHeader
 *
 * @apiSuccess {String} message Always <code>"token ok"</code>.
 * @apiUse UserObject
 * @apiSuccess {Number} user.iat Token issue time (Unix seconds).
 * @apiSuccess {Number} user.exp Token expiry time (Unix seconds).
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "token ok",
 *       "user": {
 *         "id": 5,
 *         "name": "John Doe",
 *         "email": "john.doe@example.com",
 *         "phone": "+358401234567",
 *         "role": "customer",
 *         "iat": 1764500000,
 *         "exp": 1764586400
 *       }
 *     }
 *
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */
authRouter.route('/me').get(authenticateToken, getMe);

export default authRouter;
