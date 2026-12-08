import {
  UPDATABLE_COLUMNS,
  addService,
  findServiceById,
  listServices,
  removeService,
  updateService,
  updateServiceImage,
} from '../models/service-model.js';

// is_active is stored as TINYINT(1), send it to the client as a boolean
const formatService = (service) => ({...service, is_active: Boolean(service.is_active)});

const notFoundError = (id) => {
  const error = new Error(`Service with ID ${id} not found`);
  error.status = 404;
  return error;
};

// List active services (public)
const getServices = async (req, res) => {
  const services = await listServices();
  res.json(services);
};

// Get one service by ID, active or not
const getService = async (req, res, next) => {
  const {id} = req.params;
  const service = await findServiceById(id);
  if (!service) {
    return next(notFoundError(id));
  }
  res.json(formatService(service));
};

// Create a new service
const postService = async (req, res) => {
  const {name, description, price_cents, duration_minutes, is_active} = req.body;
  const id = await addService({name, description, price_cents, duration_minutes, is_active});
  const service = await findServiceById(id);
  res.status(201).json(formatService(service));
};

// Update some fields of a service
const patchService = async (req, res, next) => {
  const {id} = req.params;
  const fields = {};
  for (const column of UPDATABLE_COLUMNS) {
    if (req.body[column] !== undefined) {
      fields[column] = req.body[column];
    }
  }
  if (Object.keys(fields).length === 0) {
    const error = new Error('No fields to update');
    error.status = 400;
    return next(error);
  }

  const updated = await updateService(id, fields);
  if (!updated) {
    return next(notFoundError(id));
  }
  const service = await findServiceById(id);
  res.json(formatService(service));
};

// Delete a service, refused if a booking uses it
const deleteService = async (req, res, next) => {
  const {id} = req.params;
  let deleted;
  try {
    deleted = await removeService(id);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      const error = new Error(`Service with ID ${id} is used by existing bookings; deactivate it instead`);
      error.status = 409;
      return next(error);
    }
    throw err;
  }
  if (!deleted) {
    return next(notFoundError(id));
  }
  res.json({message: 'Service deleted', serviceId: id});
};

// Save a new image for the service (admin only)
const putServiceImage = async (req, res, next) => {
  const {id} = req.params;
  // check if file is rejected by multer or missing
  if (!req.file) {
    const error = new Error('Invalid or missing image file');
    error.status = 400;
    return next(error);
  }
  const updated = await updateServiceImage(id, req.file.filename);
  if (!updated) {
    return next(notFoundError(id));
  }
  res.json({message: 'Service image updated', serviceId: id, image: req.file.filename});
};

export { getServices, getService, postService, patchService, deleteService, putServiceImage };
