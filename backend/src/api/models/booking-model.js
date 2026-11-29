import promisePool from '../../utils/database.js';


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

export { addBooking };
