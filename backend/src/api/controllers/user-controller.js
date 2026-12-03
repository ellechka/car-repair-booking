import bcrypt from 'bcrypt';
import {addUser, updateUserById, findPasswordHashById, updatePasswordHashByUserId} from '../models/user-model.js';

/* register a new customer */
const postUser = async (req, res, next) => {
  const password_hash = await bcrypt.hash(req.body.password, 10);
  const result = await addUser({...req.body, password_hash});
  if (!result) {
    const error = new Error('User could not be added');
    error.status = 400;
    return next(error);
  }
  res.status(201).json({message: 'New user added.', result});
};

/* patch user's credentials that have been updated in the profile page */
const patchUser = async (req, res, next) => {
  const userId = res.locals.user.id;
  const {name, email, phone} = req.body;

  const updatedUser = await updateUserById(userId, {name, email, phone});

  if (!updatedUser) {
    const error = new Error('User not found and could not be updated');
    error.status = 404;
    return next(error);
  }

  res.json({user: updatedUser});
};

/* patch user's password that has been updated in the profile page*/
const patchPassword = async (req, res, next) => {
  // Get the authenticated user's ID from the response locals
  // and current and new password from the response body
  const userId = res.locals.user.id;
  const { currentPassword, newPassword } = req.body;

  const user = await findPasswordHashById(userId);

  // Check if the user exists in the database
  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    return next(error);
  }

  // Compare the provided current password with the stored password hash
  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  // Prevent password changes if the current password is incorrect
  if (!passwordMatches) {
    const error = new Error('Current password is incorrect');
    error.status = 401;
    return next(error);
  }

  // Hash the new password before storing it in the database
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  const updated = await updatePasswordHashByUserId(userId, newPasswordHash);

  // Check whether the password was successfully updated
  if (!updated) {
    const error = new Error('Password could not be updated');
    error.status = 400;
    return next(error);
  }

  res.json({ message: 'Password updated successfully. '});
}

export {postUser, patchUser, patchPassword};
