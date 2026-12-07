import {useCallback} from 'react';
import {fetchData} from '../utils/fetchData';

const API = import.meta.env.VITE_AUTH_API;

const authHeader = () => ({Authorization: 'Bearer ' + localStorage.getItem('token')});

// Bookings for the employee page (requires an employee or admin token)
const useBookings = () => {
  const getBookings = useCallback(async (date) => {
    return await fetchData(API + '/bookings?date=' + date, {headers: authHeader()});
  }, []);

  const updateItem = useCallback(async (id, changes) => {
    return await fetchData(API + `/bookings/items/${id}`, {
      method: 'PATCH',
      headers: {...authHeader(), 'Content-Type': 'application/json'},
      body: JSON.stringify(changes),
    });
  }, []);

  // The logged-in user's own bookings (profile page)
  const getMyBookings = async () => {
    return await fetchData(API + '/users/me/bookings', {headers: authHeader()});
  };

  return {getBookings, updateItem, getMyBookings};
};

export {useBookings};
