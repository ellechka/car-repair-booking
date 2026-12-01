import express from 'express';
import {getServices} from '../controllers/service-controller.js';

const serviceRouter = express.Router();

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

serviceRouter
  .route('/')
  .get(
    getServices
  );

  export default serviceRouter;
