import promisePool from '../../utils/database.js';

// List all active services from the database Is_active = 1 means the service is active and available for booking
const listServices = async () => {
  const [rows] = await promisePool.execute(`SELECT id, name, description, price_cents, duration_minutes FROM services WHERE is_active = 1`);
  return rows;
};

export { listServices };
