import bcrypt from 'bcrypt';
import {
  listUsersByRole,
  findUserById,
  addUserWithRole,
  updateUserByAdmin,
  deleteUserById,
} from '../models/admin-user-model.js';
import {updatePasswordHashByUserId} from '../models/user-model.js';

// get all users with a specific role (customer, employee or admin)
const getUsers = async (req, res) => {
  res.json(await listUsersByRole(req.query.role));
};

// create a new user with a specific role (customer, employee or admin)
const postUser = async (req, res) => {
  const password_hash = await bcrypt.hash(req.body.password, 10);
  const id = await addUserWithRole({...req.body, password_hash});
  res.status(201).json(await findUserById(id));
};

// update a user's details, role and active status (admin only)
const patchUser = async (req, res, next) => {
  const id = Number(req.params.id);
  const {name, email, phone, role, is_active, password} = req.body;

  if (id === res.locals.user.id && (role !== 'admin' || !is_active)) {
    const error = new Error('You cannot change your own role or deactivate your own account');
    error.status = 400;
    return next(error);
  }

  const updated = await updateUserByAdmin(id, {name, email, phone, role, is_active});
  if (!updated) {
    const error = new Error(`User with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }

  // If a new password is provided, hash it and update the user's password
  if (password) {
    const password_hash = await bcrypt.hash(password, 10);
    await updatePasswordHashByUserId(id, password_hash);
  }

  res.json(await findUserById(id));
};

// delete a user by their ID (admin only)
const deleteUser = async (req, res, next) => {
  const id = Number(req.params.id);

  if (id === res.locals.user.id) {
    const error = new Error('You cannot delete your own account');
    error.status = 400;
    return next(error);
  }

  const deleted = await deleteUserById(id);
  if (!deleted) {
    const error = new Error(`User with ID ${id} not found`);
    error.status = 404;
    return next(error);
  }
  res.json({message: 'User deleted successfully.'});
};

export {getUsers, postUser, patchUser, deleteUser};
