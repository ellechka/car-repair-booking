import {
  addContactMessage,
  listContactMessages,
  updateContactMessageStatus,
  deleteContactMessageById,
} from '../models/inquiry-model.js';

// create a new contact message, either from a logged-in user or a guest
const postContactMessage = async (req, res) => {
  const id = await addContactMessage({
    user_id: res.locals.user?.id, // set when the sender is logged in
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    subject: req.body.subject,
    message: req.body.message,
  });
  res.status(201).json({message: 'Thank you! Your message has been sent.', id});
};

// get all contact messages (admin view)
const getContactMessages = async (req, res) => {
  res.json(await listContactMessages());
};
// update the status of a contact message (admin view)
const patchContactMessageStatus = async (req, res, next) => {
  const {id} = req.params;
  const {status} = req.body;
  const updated = await updateContactMessageStatus(id, status);
  if (!updated) {
    const error = new Error(`Message with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }
  res.json({message: 'Message status updated', id, status});
};

// delete a contact message by its ID (admin view)
const deleteContactMessage = async (req, res, next) => {
  const {id} = req.params;
  const deleted = await deleteContactMessageById(id);
  if (!deleted) {
    const error = new Error(`Message with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }
  res.json({message: 'Message deleted'});
};

export {postContactMessage, getContactMessages, patchContactMessageStatus, deleteContactMessage};
