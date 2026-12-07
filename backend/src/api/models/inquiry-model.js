import promisePool from '../../utils/database.js';

// Add a new contact message, returns the ID of the new message
const addContactMessage = async (contactMessage) => {
  const {user_id, name, email, phone, subject, message} = contactMessage;
  const [result] = await promisePool.execute(
    `INSERT INTO inquiries (type, user_id, guest_name, guest_email, guest_phone, subject, description)
     VALUES ('contact', ?, ?, ?, ?, ?, ?)`,
    [user_id ?? null, name, email, phone || null, subject || null, message]
  );
  return result.insertId;
};

// Get all contact messages, newest first
const listContactMessages = async () => {
  const [rows] = await promisePool.execute(
    `SELECT id, type, status, subject, description AS message, created_at, user_id,
            guest_name AS name, guest_email AS email, guest_phone AS phone
     FROM inquiries
     ORDER BY created_at DESC, id DESC`
  );
  return rows;
};

// Update the status of a contact message, returns false if the message does not exist
const updateContactMessageStatus = async (id, status) => {
  const [result] = await promisePool.execute(
    'UPDATE inquiries SET status = ? WHERE id = ?',
    [status, id]
  );
  return result.affectedRows > 0;
};

// Delete a contact message by its ID, returns false if the message does not exist
const deleteContactMessageById = async (id) => {
  const [result] = await promisePool.execute('DELETE FROM inquiries WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

export {addContactMessage, listContactMessages, updateContactMessageStatus, deleteContactMessageById};
