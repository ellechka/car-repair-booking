import {fetchData} from '../utils/fetchData';

const API = import.meta.env.VITE_AUTH_API;

const authHeader = () => ({Authorization: 'Bearer ' + localStorage.getItem('token')});

// Bookings for the employee page (requires an employee or admin token)
const useBookings = () => {
  const getBookings = async () => {
    return await fetchData(API + '/bookings', {headers: authHeader()});
  };

  const updateBookingStatus = async (id, status) => {
    return await fetchData(API + `/bookings/${id}/status`, {
      method: 'PATCH',
      headers: {...authHeader(), 'Content-Type': 'application/json'},
      body: JSON.stringify({status}),
    });
  };

  // The logged-in user's own bookings (profile page)
  const getMyBookings = async () => {
    return await fetchData(API + '/users/me/bookings', {headers: authHeader()});
  };

  return {getBookings, updateBookingStatus, getMyBookings};
};

export {useBookings};
