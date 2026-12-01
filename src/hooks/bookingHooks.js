import {fetchData} from '../utils/fetchData';
import {mockBookings} from '../data/bookings';

const API = import.meta.env.VITE_AUTH_API;

// Set to false once the backend has GET /bookings and PATCH /bookings/:id/status.
const USE_MOCK = true;

const useBookings = () => {
  const headers = {Authorization: 'Bearer ' + localStorage.getItem('token')};

  const getBookings = async () => {
    if (USE_MOCK) return mockBookings;
    return await fetchData(API + '/bookings', {headers});
  };

  const updateBookingStatus = async (id, status) => {
    if (USE_MOCK) return;
    return await fetchData(API + `/bookings/${id}/status`, {
      method: 'PATCH',
      headers: {...headers, 'Content-Type': 'application/json'},
      body: JSON.stringify({status}),
    });
  };

  return {getBookings, updateBookingStatus};
};

export {useBookings};
