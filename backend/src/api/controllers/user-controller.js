import bcrypt from 'bcrypt';
import {addUser, updateUserById} from '../models/user-model.js';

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

export {postUser, patchUser};
