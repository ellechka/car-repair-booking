import {getHolidays as fetchHolidays} from '../models/holiday-model.js';

// list all holidays for a given year, with caching and error handling
const getHolidays = async (req, res, next) => {
  try {
    const holidays = await fetchHolidays(req.query.year);
    res.json(holidays);
  } catch (err) {
    console.warn('Holiday API FAIL:', err.message);
    const error = new Error(`Failed to fetch holidays: ${err.message}`);
    error.status = 502;
    next(error);
  }
};

export {getHolidays};
