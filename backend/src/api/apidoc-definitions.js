/*
 * Shared apiDoc definitions, reused in the route files with @apiUse.
 * This file contains no code. It only holds the apiDoc comments.
 */

/**
 * @apiDefine TokenHeader
 * @apiHeader {String} Authorization Bearer token received from <code>POST /auth/login</code>.
 * @apiHeaderExample {String} Header-Example:
 *     Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 */

/**
 * @apiDefine UserObject
 * @apiSuccess {Object} user Logged-in user.
 * @apiSuccess {Number} user.id User ID.
 * @apiSuccess {String} user.name Full name.
 * @apiSuccess {String} user.email Email address (lowercase).
 * @apiSuccess {String} user.phone Phone number, or <code>null</code>.
 * @apiSuccess {String="customer","employee","admin"} user.role User role.
 */

/**
 * @apiDefine ValidationError
 * @apiError (400 Bad Request) ValidationError One or more request fields are invalid.
 *   The message lists every failing field as <code>field: reason</code>.
 * @apiErrorExample {json} 400 Bad Request:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "error": {
 *         "message": "email: must be a valid email, password: required",
 *         "status": 400
 *       }
 *     }
 */

/**
 * @apiDefine UnauthorizedError
 * @apiError (401 Unauthorized) MissingToken The Authorization header is missing.
 * @apiErrorExample {json} 401 Unauthorized:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "error": {
 *         "message": "Missing token",
 *         "status": 401
 *       }
 *     }
 */

/**
 * @apiDefine ForbiddenError
 * @apiError (403 Forbidden) InvalidToken The token is invalid or has expired.
 * @apiErrorExample {json} 403 Forbidden:
 *     HTTP/1.1 403 Forbidden
 *     {
 *       "error": {
 *         "message": "Invalid or expired token",
 *         "status": 403
 *       }
 *     }
 */
