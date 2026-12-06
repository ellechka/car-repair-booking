export const OPEN = 8;
export const CLOSE = 20;
export const BAYS = 2;

/**
 * Returns the start hours where a service of `hours` length fits.
 * @param {{start: number, hours: number}[]} bookings - the day's active bookings
 * @param {number} hours - how many slots the new service needs
 * @param {number} minStart - earliest allowed start hour (for the 2-hour rule)
 * @returns {number[]} free start hours, e.g. [8, 9, 14]
 */

export const freeStarts = (bookings, hours, minStart = OPEN) => {
  const carsPerHour = Array(24).fill(0);

  for (const booking of bookings) {
    for (let i = booking.start; i < booking.start + booking.hours; i++) {
      carsPerHour[i]++;
    }
  }

  const result = [];
  const first = Math.max(OPEN, minStart); // first possible start hour for a service
  const last = CLOSE - hours; // last possible start hour for a service of `hours` length

  for (let start = first; start <= last; start++) {
    let fits = true;
    for (let i = start; i < start + hours; i++) {
      if (carsPerHour[i] >= BAYS) {
        fits = false;
        break;
      }
    }
    if (fits) result.push(start);
  }
  return result;
};

/**
 * True if two jobs share at least one hour.
 * @param {number} aStart - start hour of job A, e.g. 9
 * @param {number} aHours - length of job A in hours
 * @param {number} bStart - start hour of job B
 * @param {number} bHours - length of job B in hours
 * @returns {boolean}
 */
export const overlaps = (aStart, aHours, bStart, bHours) =>
  aStart < bStart + bHours && bStart < aStart + aHours;

/**
 * Earliest start hour allowed for a booking on `date` (the 2-hour rule).
 * @param {string} date - 'YYYY-MM-DD'
 * @param {Date} now - current time, a parameter so tests can fix it
 * @returns {number} hour, e.g. 8, 13 or 24 (= nothing fits)
 */

export const earliestStart = (date, now = new Date()) => {
  //Helsinki time, because the shop is in Finland, regardless of the server's timezone. sv-SE gives "YYYY-MM-DD HH:MM:SS": easy to slice, and dates compare correctly as strings
  const timeNowFi = now.toLocaleString('sv-SE', {timeZone: 'Europe/Helsinki'});
  const today = timeNowFi.slice(0, 10); // 'YYYY-MM-DD'
  const hour = Number(timeNowFi.slice(11, 13)); // 'HH'
  const minute = Number(timeNowFi.slice(14, 16)); // 'MM'

  if (date < today) return 24;
  if (date > today) return OPEN;
  return hour + 2 + (minute > 0 ? 1 : 0); // same-day bookings must be at least 2 hours later
};
