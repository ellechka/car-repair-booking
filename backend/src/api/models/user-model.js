import promisePool from '../../utils/database.js';
// Find a user by email in the database
const findUserByEmail = async (email) => {
  const [rows] = await promisePool.execute(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  return rows[0];
};

// Add a new user to the database
const addUser = async (user) => {
  const {name, email, phone, password_hash} = user;
  // role is always 'customer' (the table default) for new sign-ups
  const sql = `INSERT INTO users (name, email, phone, password_hash)
               VALUES (?, ?, ?, ?)`;
  const params = [name, email, phone || null, password_hash];
  const [result] = await promisePool.execute(sql, params);
  if (result.affectedRows === 0) {
    return false;
  }
  return {id: result.insertId};
};

// Update a user's information except password by their ID
const updateUserById = async (id, {name, email, phone}) => {
  // Update the user's name, email, and phone in the database
  await promisePool.execute(
    'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
    [name, email, phone, id]
  );

  // Retrieve the updated user information from the database
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role FROM users WHERE id = ?',
    [id]
  );

  return rows[0];
};

// Find the password hash of a user by their ID to further manipulations
const findPasswordHashById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT password_hash FROM users WHERE id = ?',
    [id]
  );

  return rows[0];
}

// Update password hash of user by their id
const updatePasswordHashByUserId = async (id, passwordHash) => {
  const [result] = await promisePool.execute(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [passwordHash, id]
  )
  return result.affectedRows > 0;
}


export {findUserByEmail, addUser, updateUserById, findPasswordHashById, updatePasswordHashByUserId};
