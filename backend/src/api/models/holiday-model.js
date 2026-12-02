const HOLIDAY_URL = 'https://date.nager.at/api/v3/PublicHolidays';
const cache = new Map();

const getHolidays = async (year) => {
  const cacheKey = year;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const response = await fetch(`${HOLIDAY_URL}/${year}/FI`, {signal: AbortSignal.timeout(5000)});
  if (!response.ok) {
    throw new Error(`Failed to fetch holidays: ${response.status}`);
  }

  const holidays = await response.json();
  cache.set(cacheKey, holidays);
  return holidays;
};

const getClosedReason = async (date) => {
  const sunday = new Date(date).getUTCDay() === 0;
  try {
  const year = new Date(date).getUTCFullYear();
  const holidays = await getHolidays(year);
  const holiday = holidays.find(h => h.date === date);
  if (holiday) {
    return `Closed on ${holiday.localName}`;
    }
  } catch (error) {
    console.error('Error fetching holidays:', error.message);
  }

  if (sunday) {
    return 'Closed on Sundays';
  }
  return null;
};

console.log(await getClosedReason('2026-12-06')); // Closed on Itsenäisyyspäivä (Sunday + holiday)
console.log(await getClosedReason('2026-12-24')); // Closed on Jouluaatto (weekday holiday)
console.log(await getClosedReason('2026-12-13')); // Closed on Sundays
console.log(await getClosedReason('2026-12-10')); // null

export { getHolidays, getClosedReason };
