import {
  listClosedDays,
  addClosedDay,
  removeClosedDay,
  activeBookingsOnClosedDay,
} from '../models/closed-day-model.js';


const getClosedDays = async (req, res) => {
    res.json (await listClosedDays());
};

const postClosedDay = async (req, res, next) => {
  const {date, reason} = req.body;
  try {
    await addClosedDay(date, reason);
  }catch (err) {
    if(err.code === 'ER_DUP_ENTRY') {
      const error = new Error(`Alerdy closed on ${date}`);
      error.status = 409;
      return next(error);
    }
    throw err;
  }
  const existingBookings = await activeBookingsOnClosedDay(date);
  res.status(201).json({
    message:
    existingBookings > 0
      ? `Closed day added successfully. Note: There are ${existingBookings} active bookings on this date.`
      : 'Closed day added successfully.',
      date,
      reason,
      existingBookings,
  });
};

const deleteClosedDay = async (req, res, next) => {
  const {date} = req.params;
  const removed = await removeClosedDay(date);
  if (!removed) {
    const error = new Error(`We're already open on: ${date}`);
    error.status = 404;
    return next(error);
  }
  res.status(200).json({message: 'Closed day removed successfully.'});
};

export {getClosedDays, postClosedDay, deleteClosedDay};
