import promisePool from '../../utils/database.js';
import {freeStarts, earliestStart} from '../../utils/slots.js';


// Add a new booking with its items using a transaction to ensure data integrity
const addBooking = async (bookingData) => {
  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();

    // Insert the booking into the bookings table and get the generated booking ID
    const [result] = await conn.execute(
      'INSERT INTO bookings (user_id, guest_name, guest_email, guest_phone) VALUES (?, ?, ?, ?)',
      [
        // Use null for user_id and guest fields if they're not provided (for guest bookings)
        bookingData.user_id ?? null,
        bookingData.guest_name ?? null,
        bookingData.guest_email ?? null,
        bookingData.guest_phone ?? null,
      ]
    );
    const bookingId = result.insertId;

    // Insert each booking item into the booking_items table
    for (const item of bookingData.items) {
      const date = item.booking_time.slice(0, 10); // Extract the date part from the booking_time
      const startHour = Number(item.booking_time.slice(11, 13)); // Extract the hour part from the booking_time

      const dayBookings = await fetchDailyBookings(date, conn, true); // Fetch bookings for the day with a lock to prevent race conditions

      const free = freeStarts(dayBookings, item.hours, earliestStart(date)); // Get free start hours for the service duration
      if (!free.includes(startHour)) {
        const error = new Error(`Booking time ${item.booking_time} is not available`);
        error.status = 409; // Conflict status code
        throw error;
      }
      await conn.execute(
        'INSERT INTO booking_items (booking_id, service_id, price_cents, vehicle_id, vehicle_description, booking_time, customer_notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [bookingId, item.service_id, item.price_cents, item.vehicle_id ?? null, item.vehicle_description ?? null, item.booking_time, item.customer_notes ?? null]
      );
    }
    await conn.commit();
    return bookingId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally { // Ensure the connection is released back to the pool
    conn.release();
  }
};

// List bookings with their items, grouped by booking.
// All bookings (for employees), or only one user's when userId is given.
const listBookings = async ({userId, date} = {}) => {
  const where = [];
  const params = [];
  if (userId) {
    where.push('b.user_id = ?');
    params.push(userId);
  }
  if (date) {
    where.push('bi.booking_time >= ? AND bi.booking_time < ? + INTERVAL 1 DAY');
    params.push(date, date);
  }
  const [rows] = await promisePool.execute(
    `SELECT b.id,
            COALESCE(u.name, b.guest_name) AS customer_name,
            COALESCE(u.phone, b.guest_phone) AS customer_phone,
            bi.id AS item_id, bi.status, bi.bay, (s.duration_minutes + 59) DIV 60 AS hours,
            s.name AS service_name, bi.vehicle_description, bi.booking_time, bi.customer_notes
     FROM bookings b
     JOIN booking_items bi ON bi.booking_id = b.id
     JOIN services s ON s.id = bi.service_id
     LEFT JOIN users u ON u.id = b.user_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY bi.booking_time, b.id, bi.id`,
      params // Pass the parameters for the WHERE clause to prevent SQL injection
  );

  // Group the rows by booking ID, a Map keeps the order from the query
  const bookings = new Map();
  for (const row of rows) {
    if (!bookings.has(row.id)) {
      bookings.set(row.id, {
        id: row.id,
        status: row.status,
        customer: {name: row.customer_name, phone: row.customer_phone},
        items: [],
      });
    }
    bookings.get(row.id).items.push({
      service_name: row.service_name,
      vehicle_description: row.vehicle_description,
      booking_time: row.booking_time,
      customer_notes: row.customer_notes,
    });
  }
  return [...bookings.values()];
};

// Update the status of a booking, returns false if the booking does not exist
const updateBookingStatus = async (id, status) => {
  const [result] = await promisePool.execute(
    'UPDATE bookings SET status = ? WHERE id = ?',
    [status, id]
  );
  return result.affectedRows > 0;
};

// Active bookings on one day, as {start, hours} for freeStarts
const fetchDailyBookings = async (date, conn = promisePool, lock = false) => {
  const [rows] = await conn.execute( // SQL query to get active bookings for a specific date with start hour and duration in hours.
    `SELECT HOUR(bi.booking_time) AS start,
    (s.duration_minutes + 59) DIV 60 AS hours
    FROM booking_items bi
    JOIN services s ON s.id = bi.service_id
    WHERE b.status <> 'cancelled'
    AND bi.booking_time >= ?
    AND bi.booking_time <  ? + INTERVAL 1 DAY` + (lock ? ' FOR UPDATE' : ''), // lock the rows if requested, to prevent race conditions when checking availability and creating a booking
    [date, date]
  );
  return rows;
};

export { addBooking, listBookings, updateBookingStatus,fetchDailyBookings };
