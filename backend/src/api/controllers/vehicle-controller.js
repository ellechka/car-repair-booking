import { findVehiclesByUserId, findVehicleById, addVehicle, updateVehicleById, deleteVehicleById } from '../models/vehicle-model.js';

const createError = (message, status) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

/* GET /users/me/vehicles: all vehicles of the logged-in user */
const getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await findVehiclesByUserId(res.locals.user.id);
    res.json(vehicles); // an empty array is fine: the frontend shows "No vehicles yet."
  } catch (err) {
    next(err);
  }
};

/* POST /users/me/vehicles: add a vehicle to the logged-in user */
const postVehicle = async (req, res, next) => {
  try {
    const userId = res.locals.user.id;
    const { make, model, year, plate, vin } = req.body;

    const vehicleId = await addVehicle(userId, { make, model, year, plate, vin });
    const vehicle = await findVehicleById(vehicleId, userId);

    res.status(201).json(vehicle);
  } catch (err) {
    next(err);
  }
};

/* PATCH /users/me/vehicles/:id: update a vehicle of the logged-in user */
const patchVehicle = async (req, res, next) => {
  try {
    const userId = res.locals.user.id;
    const vehicleId = Number(req.params.id);
    const { make, model, year, plate, vin } = req.body;

    // Check that the vehicle exists and belongs to this user
    const existing = await findVehicleById(vehicleId, userId);
    if (!existing) {
      return next(createError('Vehicle not found', 404));
    }

    await updateVehicleById(vehicleId, userId, { make, model, year, plate, vin });

    // Return the fresh version so the frontend gets all fields
    const updated = await findVehicleById(vehicleId, userId);
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

/* DELETE /users/me/vehicles/:id: delete a vehicle of the logged-in user */
const deleteVehicle = async (req, res, next) => {
  try {
    const userId = res.locals.user.id;
    const vehicleId = Number(req.params.id);

    const deleted = await deleteVehicleById(vehicleId, userId);
    if (!deleted) {
      // Not found or belongs to someone else: don't reveal which
      return next(createError('Vehicle not found', 404));
    }

    // JSON body, so response.json() in fetchData doesn't fail
    res.json({ message: 'Vehicle deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

export { getMyVehicles, postVehicle, patchVehicle, deleteVehicle };
