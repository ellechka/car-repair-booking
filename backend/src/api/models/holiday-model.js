import {findClosedDay} from './closed-day-model.js';

const HOLIDAY_URL = 'https://date.nager.at/api/v3/PublicHolidays';
const cache = new Map();

const getHolidays = async (year) => {
  const cacheKey = year;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const response = await fetch(`${HOLIDAY_URL}/${year}/FI`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch holidays: ${response.status}`);
  }

  const data = await response.json();

  // Map the data to only include the necessary fields
  const holidays = data.map(({date, localName, name}) => ({
    date,
    localName,
    name,
  }));
  cache.set(cacheKey, holidays);
  return holidays;
};

const getClosedReason = async (date) => {
  date = date.slice(0, 10); // Ensure date is in 'YYYY-MM-DD' format
  const closedDay = await findClosedDay(date);
  if (closedDay) {
    return closedDay.reason;
  }
  const sunday = new Date(date).getUTCDay() === 0;
  try {
    const year = new Date(date).getUTCFullYear();
    const holidays = await getHolidays(year);
    const holiday = holidays.find((h) => h.date === date);
    if (holiday) {
      return `We are closed on ${holiday.localName}`;
    }
  } catch (error) {
    console.error('Error fetching holidays:', error.message);
  }

  if (sunday) {
    return 'We are closed on Sundays';
  }
  return null;
};

export {getHolidays, getClosedReason};
