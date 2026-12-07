import promisePool from '../../utils/database.js';

// List all bookings, with their items and customer details (if the booking was made by a registered user)
const listAllBookings = async () => {
  const [rows] = await promisePool.execute(
    `SELECT b.id, bi.status, b.user_id,
            COALESCE(u.name, b.guest_name) AS customer_name,
            COALESCE(u.email, b.guest_email) AS customer_email,
            COALESCE(u.phone, b.guest_phone) AS customer_phone,
            bi.id AS item_id, bi.service_id, s.name AS service_name, bi.price_cents,
            bi.vehicle_description, bi.customer_notes,
            DATE_FORMAT(bi.booking_time, '%Y-%m-%dT%H:%i') AS booking_time
     FROM bookings b
     JOIN booking_items bi ON bi.booking_id = b.id
     JOIN services s ON s.id = bi.service_id
     LEFT JOIN users u ON u.id = b.user_id
     ORDER BY bi.booking_time, b.id, bi.id`
  );

  // Group the rows by booking ID, and collect the items for each booking
  const bookings = new Map();
  for (const row of rows) {
    if (!bookings.has(row.id)) {
      bookings.set(row.id, {
        id: row.id,
        status: row.status,
        user_id: row.user_id,
        customer: {name: row.customer_name, email: row.customer_email, phone: row.customer_phone},
        items: [],
      });
    }
    bookings.get(row.id).items.push({
      id: row.item_id,
      service_id: row.service_id,
      service_name: row.service_name,
      price_cents: row.price_cents,
      vehicle_description: row.vehicle_description,
      booking_time: row.booking_time,
      customer_notes: row.customer_notes,
    });
  }
  return [...bookings.values()];
};

// Find a booking item by its ID and the booking ID it belongs to
const findBookingItem = async (itemId, bookingId) => {
  const [rows] = await promisePool.execute(
    'SELECT id, service_id, price_cents FROM booking_items WHERE id = ? AND booking_id = ?',
    [itemId, bookingId]
  );
  return rows[0];
};

// Update the guest details of a booking made by a guest (not a registered user)
const updateGuestDetails = async (id, {guest_name, guest_email, guest_phone}) => {
  const [result] = await promisePool.execute(
    'UPDATE bookings SET guest_name = ?, guest_email = ?, guest_phone = ? WHERE id = ? AND user_id IS NULL',
    [guest_name, guest_email, guest_phone, id]
  );
  return result.affectedRows > 0;
};

// Update one booking item of a booking
const updateBookingItem = async (itemId, bookingId, item) => {
  const {service_id, price_cents, booking_time, vehicle_description, customer_notes} = item;
  const [result] = await promisePool.execute(
    `UPDATE booking_items
     SET service_id = ?, price_cents = ?, booking_time = ?, vehicle_description = ?, customer_notes = ?
     WHERE id = ? AND booking_id = ?`,
    [service_id, price_cents, booking_time, vehicle_description, customer_notes ?? null, itemId, bookingId]
  );
  return result.affectedRows > 0;
};

// Update the status of a booking
const deleteBookingById = async (id) => {
  const [result] = await promisePool.execute('DELETE FROM bookings WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

export {listAllBookings, findBookingItem, updateGuestDetails, updateBookingItem, deleteBookingById};
