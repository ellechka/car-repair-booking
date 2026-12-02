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

const updateUserById = async (id, {name, email, phone}) => {
  await promisePool.execute(
    'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
    [name, email, phone, id]
  );

  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role FROM users WHERE id = ?',
    [id]
  );

  return rows[0];
};

export {findUserByEmail, addUser, updateUserById};
