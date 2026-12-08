import promisePool from '../../utils/database.js';

const listClosedDays = async () => {
  const [rows] = await promisePool.query(
    `SELECT DATE_FORMAT(date, "%Y-%m-%d") AS date, reason FROM closed_days ORDER BY date ASC`
  );
  return rows;
};

const findClosedDay = async (date) => {
  const [rows] = await promisePool.query(
    `SELECT DATE_FORMAT(date, '%Y-%m-%d') AS date, reason FROM closed_days WHERE date = ?`,
    [date]
  );
  return rows[0];
};

const addClosedDay = async (date, reason) => {
  await promisePool.execute(
    `INSERT INTO closed_days (date, reason) VALUES (?, ?)`,
    [date, reason]
  );
};

const removeClosedDay = async (date) => {
  const [result] = await promisePool.execute(
    `DELETE FROM closed_days WHERE date = ?`,
    [date]
  );
  return result.affectedRows > 0;
};

const activeBookingsOnClosedDay = async (date) => {
  const [rows] = await promisePool.execute(
    `SELECT COUNT(*) AS count FROM booking_items WHERE DATE(booking_time) = ? AND status <> 'cancelled'`,
    [date]
  );
  return rows[0].count;
};

export {
  listClosedDays,
  findClosedDay,
  addClosedDay,
  removeClosedDay,
  activeBookingsOnClosedDay,
};
