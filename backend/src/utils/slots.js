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
  const first = Math.max(OPEN, minStart);
  const last = CLOSE - hours;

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
