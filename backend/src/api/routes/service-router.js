import express from 'express';
import {body, param} from 'express-validator';
import {
  deleteService,
  getService,
  getServices,
  patchService,
  postService,
  putServiceImage,
} from '../controllers/service-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken, requireRole} from '../../middlewares/authentication.js'
import {upload} from '../../middlewares/upload.js';;

const serviceRouter = express.Router();

// Only staff can manage services
const staffOnly = [authenticateToken, requireRole('employee', 'admin')];

const validateId = param('id').isInt({min: 1}).toInt();

// Validation rules for the service fields, on PATCH every field is optional
const serviceFieldRules = (partial) => {
  const field = (name) => (partial ? body(name).optional() : body(name));
  return [
    field('name').trim().isString().isLength({min: 1, max: 150}),
    body('description').optional({nullable: true}).trim().isString().isLength({max: 2000}),
    field('price_cents').isInt({min: 0}).withMessage('must be a whole number, 0 or more').toInt(),
    field('duration_minutes').isInt({min: 1, max: 65535}).withMessage('must be a whole number between 1 and 65535').toInt(),
    body('is_active').optional().isBoolean({strict: true}).withMessage('must be true or false').toBoolean(),
  ];
};

/**
 * @apiDefine ServiceObject
 * @apiSuccess {Number} id Service ID.
 * @apiSuccess {String} name Service name.
 * @apiSuccess {String} description Description, or <code>null</code>.
 * @apiSuccess {Number} price_cents Price in cents (8900 = 89.00 €).
 * @apiSuccess {Number} duration_minutes Estimated duration.
 * @apiSuccess {Boolean} is_active Whether customers can see and book the service.
 * @apiSuccessExample {json} 200 OK:
 *     {
 *       "id": 1,
 *       "name": "Oil change",
 *       "description": "Engine oil and filter replacement",
 *       "price_cents": 8900,
 *       "duration_minutes": 45,
 *       "is_active": true
 *     }
 */

/**
 * @apiDefine ServiceNotFoundError
 * @apiError (404 Not Found) ServiceNotFound No service with this ID.
 * @apiErrorExample {json} 404 Not Found:
 *     {
 *       "error": {
 *         "message": "Service with ID 999 not found",
 *         "status": 404
 *       }
 *     }
 */

/**
 * @api {get} /services List active services
 * @apiName GetServices
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Returns all services the garage currently offers.
 *   Inactive services (<code>is_active = 0</code>) are not included.
 *
 * @apiSuccess {Object[]} services List of services.
 * @apiSuccess {Number} services.id Service ID.
 * @apiSuccess {String} services.name Service name.
 * @apiSuccess {String} services.description Description, or <code>null</code>.
 * @apiSuccess {Number} services.price_cents Price in cents (8900 = 89.00 €).
 * @apiSuccess {Number} services.duration_minutes Estimated duration.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     [
 *       {
 *         "id": 1,
 *         "name": "Oil change",
 *         "description": "Engine oil and filter replacement",
 *         "price_cents": 8900,
 *         "duration_minutes": 45
 *       }
 *     ]
 */

/**
 * @api {post} /services Create a service
 * @apiName PostService
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Adds a new service.
 *   Only for users with role <code>employee</code> or <code>admin</code>.
 *
 * @apiUse TokenHeader
 * @apiBody {String{1..150}} name Service name.
 * @apiBody {String{0..2000}} [description] Description.
 * @apiBody {Number} price_cents Price in cents, 0 or more.
 * @apiBody {Number{1-65535}} duration_minutes Estimated duration in minutes.
 * @apiBody {Boolean} [is_active=true] Whether customers can see and book the service.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "name": "Battery replacement",
 *       "description": "Battery test and replacement",
 *       "price_cents": 4900,
 *       "duration_minutes": 30
 *     }
 *
 * @apiSuccess (201 Created) {Object} service The created service, same fields as in <code>GET /services/:id</code>.
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */

/**
 * @api {get} /services/:id Get a service
 * @apiName GetService
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Returns one service, including inactive ones.
 *   Only for users with role <code>employee</code> or <code>admin</code>.
 *
 * @apiUse TokenHeader
 * @apiParam {Number} id Service ID.
 *
 * @apiUse ServiceObject
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse ServiceNotFoundError
 */

/**
 * @api {patch} /services/:id Update a service
 * @apiName PatchService
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Changes one or more fields of a service. Fields that are not sent stay the same.
 *   Set <code>is_active</code> to <code>false</code> to hide a service from customers
 *   without deleting it. Only for users with role <code>employee</code> or <code>admin</code>.
 *
 * @apiUse TokenHeader
 * @apiParam {Number} id Service ID.
 * @apiBody {String{1..150}} [name] Service name.
 * @apiBody {String{0..2000}} [description] Description, or <code>null</code> to clear it.
 * @apiBody {Number} [price_cents] Price in cents, 0 or more.
 * @apiBody {Number{1-65535}} [duration_minutes] Estimated duration in minutes.
 * @apiBody {Boolean} [is_active] Whether customers can see and book the service.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "price_cents": 9500,
 *       "is_active": false
 *     }
 *
 * @apiUse ServiceObject
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse ServiceNotFoundError
 */

/**
 * @api {delete} /services/:id Delete a service
 * @apiName DeleteService
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Deletes a service. A service that is used in a booking cannot be deleted;
 *   deactivate it with <code>PATCH /services/:id</code> instead.
 *   Only for users with role <code>employee</code> or <code>admin</code>.
 *
 * @apiUse TokenHeader
 * @apiParam {Number} id Service ID.
 *
 * @apiSuccessExample {json} 200 OK:
 *     {
 *       "message": "Service deleted",
 *       "serviceId": 7
 *     }
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse ServiceNotFoundError
 * @apiError (409 Conflict) ServiceInUse The service is used by existing bookings.
 * @apiErrorExample {json} 409 Conflict:
 *     {
 *       "error": {
 *         "message": "Service with ID 1 is used by existing bookings; deactivate it instead",
 *         "status": 409
 *       }
 *     }
 */

serviceRouter
  .route('/')
  .get(getServices)
  .post(...staffOnly, ...serviceFieldRules(false), validationErrors, postService);

serviceRouter
  .route('/:id')
  .get(...staffOnly, validateId, validationErrors, getService)
  .patch(...staffOnly, validateId, ...serviceFieldRules(true), validationErrors, patchService)
  .delete(...staffOnly, validateId, validationErrors, deleteService);

/**
 * @api {put} /services/:id/image Upload or replace a service image
 * @apiName PutServiceImage
 * @apiGroup Services
 * @apiVersion 1.0.0
 * @apiDescription Only for users with role <code>admin</code>.
 *   Send the image as <code>multipart/form-data</code> in the field <code>image</code>, max 10 MB.
 *   The image is saved to the uploads folder and shown at <code>/api/uploads/&lt;image&gt;</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Service ID.
 * @apiBody {File} image The image file.
 *
 * @apiSuccess (200 OK) {String} message Confirmation message.
 * @apiSuccess (200 OK) {Number} serviceId Service ID.
 * @apiSuccess (200 OK) {String} image Filename of the saved image.
 *
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse ServiceNotFoundError
 * @apiError (400 Bad Request) InvalidFile The file is missing or is not an image.
 */

serviceRouter
  .route('/:id/image')
  .put(authenticateToken, requireRole('admin'), validateId, validationErrors, upload.single('image'), putServiceImage);  

export default serviceRouter;
