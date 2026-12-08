import express from 'express';
import {body, param} from 'express-validator';
import {
  getMyVehicles,
  postVehicle,
  patchVehicle,
  deleteVehicle,
} from '../controllers/vehicle-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken} from '../../middlewares/authentication.js';

const vehicleRouter = express.Router();

/**
 * @api {get} /users/me/vehicles Get current user's vehicles
 * @apiName GetMyVehicles
 * @apiGroup Vehicles
 * @apiVersion 1.0.0
 * @apiDescription Returns all vehicles of the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiSuccess {Object[]} vehicles List of vehicles (empty array if none).
 * @apiSuccess {Number} vehicles.id Vehicle ID.
 * @apiSuccess {String} vehicles.make Make.
 * @apiSuccess {String} vehicles.model Model.
 * @apiSuccess {Number} vehicles.year Year, or null.
 * @apiSuccess {String} vehicles.plate Registration plate.
 * @apiSuccess {String} vehicles.vin VIN, or null.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     [
 *       {
 *         "id": 1,
 *         "make": "Toyota",
 *         "model": "Corolla",
 *         "year": 2018,
 *         "plate": "ABC-123",
 *         "vin": null
 *       }
 *     ]
 *
 * @apiUse UnauthorizedError
 */
vehicleRouter.route('/').get(authenticateToken, getMyVehicles);

/**
 * @api {post} /users/me/vehicles Add a vehicle
 * @apiName PostVehicle
 * @apiGroup Vehicles
 * @apiVersion 1.0.0
 * @apiDescription Adds a vehicle to the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiBody {String{1..60}} make Make.
 * @apiBody {String{1..60}} model Model.
 * @apiBody {String{1..20}} plate Registration plate.
 * @apiBody {Number} [year] Year of manufacture.
 * @apiBody {String{11..17}} [vin] VIN.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "make": "Toyota",
 *       "model": "Corolla",
 *       "year": 2018,
 *       "plate": "ABC-123",
 *       "vin": "JTDBR32E720012345"
 *     }
 *
 * @apiSuccess (201 Created) {Number} id Vehicle ID.
 * @apiSuccess (201 Created) {String} make Make.
 * @apiSuccess (201 Created) {String} model Model.
 * @apiSuccess (201 Created) {Number} year Year, or null.
 * @apiSuccess (201 Created) {String} plate Registration plate.
 * @apiSuccess (201 Created) {String} vin VIN, or null.
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiError (409 Conflict) VehicleExists A vehicle with this plate or VIN already exists.
 */
vehicleRouter.route('/').post(
  authenticateToken,
  body('make')
    .trim()
    .isLength({min: 1, max: 60})
    .withMessage('required, max 60 characters'),
  body('model')
    .trim()
    .isLength({min: 1, max: 60})
    .withMessage('required, max 60 characters'),
  body('plate')
    .trim()
    .toUpperCase()
    .isLength({min: 1, max: 10})
    .matches(/^(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]+((-| )[A-Z0-9]+)?$/)
    .withMessage(
      'Plate must be a Finnish, Swedish or Estonian plate, e.g. ABC-123'
    ),
  body('year')
    .optional({values: 'null'})
    .isInt({min: 1900, max: new Date().getFullYear() + 1})
    .withMessage('must be a valid year'),
  body('vin')
    .optional({values: 'falsy'})
    .trim()
    .isLength({min: 11, max: 17})
    .withMessage('must be 11-17 characters'),
  validationErrors,
  postVehicle
);

/**
 * @api {patch} /users/me/vehicles/:id Update a vehicle
 * @apiName PatchVehicle
 * @apiGroup Vehicles
 * @apiVersion 1.0.0
 * @apiDescription Updates a vehicle that belongs to the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Vehicle ID.
 * @apiBody {String{1..60}} make Make.
 * @apiBody {String{1..60}} model Model.
 * @apiBody {String{1..20}} plate Registration plate.
 * @apiBody {Number} [year] Year of manufacture.
 * @apiBody {String{11..17}} [vin] VIN.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "make": "Toyota",
 *       "model": "Corolla",
 *       "year": 2019,
 *       "plate": "ABC-123",
 *       "vin": "JTDBR32E720012345"
 *     }
 *
 * @apiSuccess {Number} id Vehicle ID.
 * @apiSuccess {String} make Make.
 * @apiSuccess {String} model Model.
 * @apiSuccess {Number} year Year, or null.
 * @apiSuccess {String} plate Registration plate.
 * @apiSuccess {String} vin VIN, or null.
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiError (404 Not Found) VehicleNotFound The vehicle was not found or belongs to another user.
 * @apiError (409 Conflict) VehicleExists A vehicle with this plate or VIN already exists.
 */
vehicleRouter.route('/:id').patch(
  authenticateToken,
  param('id').isInt({min: 1}).withMessage('must be a positive integer'),
  body('make')
    .trim()
    .isLength({min: 1, max: 60})
    .withMessage('required, max 60 characters'),
  body('model')
    .trim()
    .isLength({min: 1, max: 60})
    .withMessage('required, max 60 characters'),
  body('plate')
    .trim()
    .toUpperCase()
    .isLength({min: 1, max: 10})
    .matches(/^(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]+((-| )[A-Z0-9]+)?$/)
    .withMessage(
      'Plate must be a Finnish, Swedish or Estonian plate, e.g. ABC-123'
    ),
  body('year')
    .optional({values: 'null'})
    .isInt({min: 1900, max: new Date().getFullYear() + 1})
    .withMessage('must be a valid year'),
  body('vin')
    .optional({values: 'falsy'})
    .trim()
    .isLength({min: 11, max: 17})
    .withMessage('must be 11-17 characters'),
  validationErrors,
  patchVehicle
);

/**
 * @api {delete} /users/me/vehicles/:id Delete a vehicle
 * @apiName DeleteVehicle
 * @apiGroup Vehicles
 * @apiVersion 1.0.0
 * @apiDescription Deletes a vehicle that belongs to the authenticated user.
 *   The user ID is taken from the authentication token.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Vehicle ID.
 *
 * @apiSuccess {String} message Confirmation message.
 * @apiSuccessExample {json} 200 OK:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "Vehicle deleted successfully."
 *     }
 *
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiError (404 Not Found) VehicleNotFound The vehicle was not found or belongs to another user.
 */
vehicleRouter
  .route('/:id')
  .delete(
    authenticateToken,
    param('id').isInt({min: 1}).withMessage('must be a positive integer'),
    validationErrors,
    deleteVehicle
  );

export default vehicleRouter;
