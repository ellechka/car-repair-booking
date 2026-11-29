import promisePool from '../../utils/database.js';

const listServices = async () => {
  const [rows] = await promisePool.execute(`SELECT id, name, description, price_cents, duration_minutes FROM services WHERE is_active = 1`);
  return rows;
};

export { listServices };
