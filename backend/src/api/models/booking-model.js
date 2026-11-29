import promisePool from '../../utils/database.js';

const addBooking = async (bookingData) => {
  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      'INSERT INTO bookings (user_id, guest_name, guest_email, guest_phone, status) VALUES (?, ?, ?, ?)',
      [
        bookingData.user_id ?? null,
        bookingData.guest_name ?? null,
        bookingData.guest_email ?? null,
        bookingData.guest_phone ?? null,
      ]
    );
    const bookingId = result.insertId;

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
  } finally {
    conn.release();
  }
};

export { addBooking };
