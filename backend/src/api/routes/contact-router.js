import express from 'express';
import {body, param} from 'express-validator';
import {
  postContactMessage,
  getContactMessages,
  patchContactMessageStatus,
  deleteContactMessage,
} from '../controllers/contact-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {authenticateToken, optionalAuth, requireRole} from '../../middlewares/authentication.js';

const MESSAGE_STATUSES = ['new', 'in_review', 'quoted', 'accepted', 'declined', 'closed'];

const contactRouter = express.Router();

/**
 * @api {post} /contact Send a message from the Contact us page
 * @apiName PostContactMessage
 * @apiGroup Contact
 * @apiVersion 1.0.0
 * @apiDescription Open to everyone. If a valid token is sent, the message is linked to that user.
 *   Messages are saved in the <code>inquiries</code> table with <code>type = 'contact'</code>.
 *
 * @apiBody {String{1..120}} name Sender's name.
 * @apiBody {String} email Sender's email.
 * @apiBody {String{..40}} [phone] Sender's phone number.
 * @apiBody {String{..150}} [subject] Topic of the message.
 * @apiBody {String{1..5000}} message The message.
 *
 * @apiParamExample {json} Request-Example:
 *     {
 *       "name": "Liisa Asiakas",
 *       "email": "liisa@example.com",
 *       "subject": "Opening hours",
 *       "message": "Are you open on Saturdays?"
 *     }
 *
 * @apiSuccess (201 Created) {String} message Confirmation message.
 * @apiSuccess (201 Created) {Number} id ID of the saved message.
 *
 * @apiUse ValidationError
 */

contactRouter
  .route('/')
  .post(
    optionalAuth,
    body('name').trim().isLength({min: 1, max: 120}).withMessage('required, max 120 characters'),
    body('email').trim().customSanitizer((value) => value.toLowerCase()).isEmail().withMessage('must be a valid email'),
    body('phone').optional({values: 'falsy'}).trim().isLength({max: 40}),
    body('subject').optional({values: 'falsy'}).trim().isLength({max: 150}).withMessage('max 150 characters'),
    body('message').trim().isLength({min: 1, max: 5000}).withMessage('required, max 5000 characters'),
    validationErrors,
    postContactMessage
  );

/**
 * @api {get} /contact List all messages
 * @apiName GetContactMessages
 * @apiGroup Contact
 * @apiVersion 1.0.0
 * @apiDescription Newest first. Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiSuccess {Object[]} messages List of messages.
 * @apiSuccess {Number} messages.id Message ID.
 * @apiSuccess {String} messages.type <code>contact</code> or <code>repair</code>.
 * @apiSuccess {String} messages.status Message status.
 * @apiSuccess {String} messages.subject Subject, or null.
 * @apiSuccess {String} messages.message The message.
 * @apiSuccess {String} messages.name Sender's name.
 * @apiSuccess {String} messages.email Sender's email.
 * @apiSuccess {String} messages.phone Sender's phone, or null.
 * @apiSuccess {String} messages.created_at When the message was sent.
 */
contactRouter
  .route('/')
  .get(authenticateToken, requireRole('admin'), getContactMessages);

/**
 * @api {patch} /contact/:id/status Change a message's status
 * @apiName PatchContactMessageStatus
 * @apiGroup Contact
 * @apiVersion 1.0.0
 * @apiDescription Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Message ID.
 * @apiBody {String="new","in_review","quoted","accepted","declined","closed"} status New status.
 *
 * @apiUse ValidationError
 * @apiError (404 Not Found) MessageNotFound No message with this ID.
 */
contactRouter
  .route('/:id/status')
  .patch(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).toInt(),
    body('status').isIn(MESSAGE_STATUSES).withMessage(`must be one of ${MESSAGE_STATUSES.join(', ')}`),
    validationErrors,
    patchContactMessageStatus
  );

/**
 * @api {delete} /contact/:id Delete a message
 * @apiName DeleteContactMessage
 * @apiGroup Contact
 * @apiVersion 1.0.0
 * @apiDescription Only for users with role <code>admin</code>.
 *
 * @apiUse TokenHeader
 *
 * @apiParam {Number} id Message ID.
 *
 * @apiError (404 Not Found) MessageNotFound No message with this ID.
 */
contactRouter
  .route('/:id')
  .delete(
    authenticateToken,
    requireRole('admin'),
    param('id').isInt({min: 1}).toInt(),
    validationErrors,
    deleteContactMessage
  );

export default contactRouter;
