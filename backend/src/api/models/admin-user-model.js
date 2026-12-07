import promisePool from '../../utils/database.js';

// List all users with a given role, ordered by name
const listUsersByRole = async (role) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE role = ? ORDER BY name',
    [role]
  );
  return rows;
};

// Find a user by their ID, never the password hash
const findUserById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
};

// Add a new user with a specific role, returns the ID of the new user
const addUserWithRole = async (user) => {
  const {name, email, phone, password_hash, role} = user;
  const [result] = await promisePool.execute(
    `INSERT INTO users (name, email, phone, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, phone || null, password_hash, role]
  );
  return result.insertId;
};

// Update a user's information, role and active status (the password is updated separately)
const updateUserByAdmin = async (id, {name, email, phone, role, is_active}) => {
  const [result] = await promisePool.execute(
    `UPDATE users
     SET name = ?, email = ?, phone = ?, role = ?, is_active = ?
     WHERE id = ?`,
    [name, email, phone || null, role, is_active, id]
  );
  return result.affectedRows > 0;
};

// Delete a user by their ID, along with all related data (bookings, vehicles, messages)
const deleteUserById = async (id) => {
  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();

    // Bookings made by the user, and links from other bookings to the user
    await conn.execute('DELETE FROM bookings WHERE user_id = ?', [id]);

    await conn.execute(
      `UPDATE booking_items
       SET vehicle_description = COALESCE(vehicle_description, 'Deleted vehicle'), vehicle_id = NULL
       WHERE vehicle_id IN (SELECT id FROM vehicles WHERE user_id = ?)`,
      [id]
    );

    // Inquiries (contact messages) made by the user, and links from other inquiries to the user
    await conn.execute('DELETE FROM inquiries WHERE user_id = ?', [id]);
    await conn.execute(
      'UPDATE inquiries SET vehicle_id = NULL WHERE vehicle_id IN (SELECT id FROM vehicles WHERE user_id = ?)',
      [id]
    );
    await conn.execute('UPDATE inquiries SET assigned_to = NULL WHERE assigned_to = ?', [id]);

    // Vehicles owned by the user
    await conn.execute('DELETE FROM vehicles WHERE user_id = ?', [id]);
    const [result] = await conn.execute('DELETE FROM users WHERE id = ?', [id]);

    await conn.commit();
    return result.affectedRows > 0;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally { 
    conn.release();
  }
};

export {listUsersByRole, findUserById, addUserWithRole, updateUserByAdmin, deleteUserById};
