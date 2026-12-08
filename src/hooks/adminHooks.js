import {useCallback} from 'react';
import {fetchData} from '../utils/fetchData';

const AUTH_API = import.meta.env.VITE_AUTH_API;

// Hook for the admin page's users (employees and customers)
const useAdminUsers = () => {
  // Get all users by role (employee or customer)
  const getUsers = useCallback(async (role, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    return fetchData(AUTH_API + '/admin/users?role=' + role, {
      headers: {Authorization: 'Bearer ' + token},
    });
  }, []);

  // Create a new user with a specific role (employee or customer)
  const postUser = useCallback(async (inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/admin/users', fetchOptions);
  }, []);

  // Update the user by their id
  const patchUser = useCallback(async (userId, inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/admin/users/' + userId, fetchOptions);
  }, []);

  // Delete the user by their id
  const deleteUser = useCallback(async (userId, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };

    return fetchData(AUTH_API + '/admin/users/' + userId, fetchOptions);
  }, []);

  return {getUsers, postUser, patchUser, deleteUser};
};

// Hook for the admin page's bookings
const useAdminBookings = () => {
  // Get all bookings
  const getAllBookings = useCallback(async (token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    return fetchData(AUTH_API + '/admin/bookings', {
      headers: {Authorization: 'Bearer ' + token},
    });
  }, []);

  // Create a new booking
  const postBookingByAdmin = useCallback(async (inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/admin/bookings', fetchOptions);
  }, []);

  // Update the booking by its id
  const patchBookingByAdmin = useCallback(async (bookingId, inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/admin/bookings/' + bookingId, fetchOptions);
  }, []);

  // Delete the booking by its id
  const deleteBookingByAdmin = useCallback(async (bookingId, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };

    return fetchData(AUTH_API + '/admin/bookings/' + bookingId, fetchOptions);
  }, []);

  return {
    getAllBookings,
    postBookingByAdmin,
    patchBookingByAdmin,
    deleteBookingByAdmin,
  };
};

// Hook for the admin page's contact messages
const useAdminMessages = () => {
  // Get all messages
  const getContactMessages = useCallback(async (token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    return fetchData(AUTH_API + '/contact', {
      headers: {Authorization: 'Bearer ' + token},
    });
  }, []);

  const patchContactMessageStatus = useCallback(
    async (messageId, status, token) => {
      if (!token) {
        throw new Error('You must be logged in as admin.');
      }

      const fetchOptions = {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({status}),
      };

      return fetchData(
        AUTH_API + '/contact/' + messageId + '/status',
        fetchOptions
      );
    },
    []
  );

  // Delete a contact message by its id
  const deleteContactMessage = useCallback(async (messageId, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };

    return fetchData(AUTH_API + '/contact/' + messageId, fetchOptions);
  }, []);

  return {getContactMessages, patchContactMessageStatus, deleteContactMessage};
};

const useAdminClosedDays = () => {
  const getClosedDays = useCallback(async (token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    return fetchData(AUTH_API + '/admin/closed-days', {
      headers: {Authorization: 'Bearer ' + token},
    });
  }, []);

  const postClosedDay = useCallback(async (inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };
    return fetchData(AUTH_API + '/admin/closed-days', fetchOptions);
  }, []);

  // Reopen a date
  const deleteClosedDay = useCallback(async (date, token) => {
    if (!token) {
      throw new Error('You must be logged in as admin.');
    }

    const fetchOptions = {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };

    return fetchData(AUTH_API + '/admin/closed-days/' + date, fetchOptions);
  }, []);

  return {getClosedDays, postClosedDay, deleteClosedDay};
};

export {useAdminUsers, useAdminBookings, useAdminMessages, useAdminClosedDays};
