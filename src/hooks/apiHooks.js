import {fetchData} from '../utils/fetchData';
import {useState, useEffect, useCallback} from 'react';

const AUTH_API = import.meta.env.VITE_AUTH_API;

//login hook
const useAuthentication = () => {
  const postLogin = async (inputs) => {
    const fetchOptions = {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(inputs),
    };
    const loginResult = await fetchData(AUTH_API + '/auth/login', fetchOptions);
    // save the token for later requests that need authentication
    localStorage.setItem('token', loginResult.token);
    return loginResult;
  };

  return {postLogin};
};

//authentication hook for registering a new user
const useUser = () => {
  const postUser = useCallback(async (inputs) => {
    const fetchOptions = {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(inputs),
    };
    return await fetchData(AUTH_API + '/users', fetchOptions);
  }, []);
  const getUserByToken = useCallback(async (token) => {
    const result = await fetchData(AUTH_API + '/auth/me', {
      headers: {Authorization: 'Bearer ' + token},
    });
    return result.user;
  }, []);

  // update user profile hook
  const patchProfile = useCallback(async (inputs) => {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('You must be logged in to update the profile.');
    }

    // Make sure to include the Authorization header with the token in the request
    return await fetchData(AUTH_API + '/users/me', {
      method: 'PATCH',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inputs),
    });
  }, []);
// Change the user's password. The token is read from local storage;
// backend errors (e.g. wrong current password) are thrown by fetchData.
  const patchPassword = useCallback( async ({currentPassword, newPassword}) => {
    const token = localStorage.getItem('token');

    // Fail early if the user is not logged in
    if (!token) {
      throw new Error('You must be logged in to update the password.');
    }

    return fetchData(AUTH_API + '/users/me/password', {
      method: 'PATCH',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      // confirmPassword is checked in the browser and not sent
      body: JSON.stringify({currentPassword, newPassword}),
    });
  }, []);

  return {postUser, getUserByToken, patchProfile, patchPassword};
};

const useServices = () => {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');

  // Fetch the active services, also called again after a service is changed
  const reload = useCallback(() => {
    return fetchData(AUTH_API + '/services')
      .then((data) => {
        setServices(data);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return {services, error, reload};
};

// Create, update and delete services (requires an employee or admin token)
const useServiceAdmin = () => {
  const request = (method, path, body) =>
    fetchData(AUTH_API + path, {
      method,
      headers: {
        Authorization: 'Bearer ' + localStorage.getItem('token'),
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  const createService = (fields) => request('POST', '/services', fields);
  const updateService = (id, fields) => request('PATCH', `/services/${id}`, fields);
  const deleteService = (id) => request('DELETE', `/services/${id}`);

  // Upload a new image for the service (admin only)
  const uploadServiceImage = (id, file) => {
    const formData = new FormData();
    formData.append('image', file);
    const fetchOptions = {
      method: 'PUT',
      headers: {
        Authorization: 'Bearer ' + localStorage.getItem('token'),
      },
      body: formData,
    };
    return fetchData(AUTH_API + `/services/${id}/image`, fetchOptions);
  };

  return {createService, updateService, deleteService, uploadServiceImage};
};
/* Hook for the vehicle API requests of the logged-in user.
Every function takes the token as the last argument and throws if it is missing;
backend errors are thrown by fetchData and shown by the components. */
const useVehicles = () => {
  // Get all vehicles of the user
  const getVehiclesByUserToken = useCallback( async (token) => {
    if (!token) {
      throw new Error('You must be logged in to view your vehicle.');
    }

    return fetchData(AUTH_API + '/users/me/vehicles', {
      headers: {Authorization: 'Bearer ' + token},
    });
  }, []);

  // Add a new vehicle to the user
  const postVehicle = useCallback(async (inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in to add a vehicle.');
    }

    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/users/me/vehicles', fetchOptions);
  }, []);

  // Update the vehicle by its id
  const patchVehicle = useCallback(async (vehicleId, inputs, token) => {
    if (!token) {
      throw new Error('You must be logged in to update a vehicle.');
    }

    const fetchOptions = {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(inputs),
    };

    return fetchData(AUTH_API + '/users/me/vehicles/' + vehicleId, fetchOptions);
  }, []);

  // Delete the vehicle by its id
  const deleteVehicle = useCallback(async (vehicleId, token) => {
    if (!token) {
      throw new Error('You must be logged in to delete a vehicle.');
    }

    const fetchOptions = {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    };

    return fetchData(AUTH_API + '/users/me/vehicles/' + vehicleId, fetchOptions);
  }, []);

  return { getVehiclesByUserToken, postVehicle, patchVehicle, deleteVehicle };
}

const useBooking = () => {
  const postBooking = async (inputs) => {
    // Logged-in users send their token so the booking is linked to their account
    const token = localStorage.getItem('token');
    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && {Authorization: 'Bearer ' + token}),
      },
      body: JSON.stringify(inputs),
    };
    return await fetchData(AUTH_API + '/bookings', fetchOptions);
  };

  return {postBooking};
};

const useHolidays = (year) => {
  const [holidays, setHolidays] = useState([]);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const data = await fetchData(AUTH_API + `/holidays?year=${year}`);
        setHolidays(data);
      } catch (error) {
        setHolidays([]);
        console.error('Error fetching holidays:', error);
      }
    };

    fetchHolidays();
  }, [year]);

  return holidays;
};

const useSlots = (date, serviceId) => {
  const [slots, setSlots] = useState([]);
  const [closedReason, setClosedReason] = useState(null);

  useEffect(() => {
    if (!date || !serviceId) {
      return;
    }

    let ignore = false; // set when date/service changes before the answer arrives, let because needs to be changed in the cleanup function

    const fetchSlots = async () => {
      try {
        const data = await fetchData(
          AUTH_API + `/bookings/slots?date=${date}&service_id=${serviceId}`
        );
        if (!ignore) {
          setSlots(data.slots);
          setClosedReason(data.closedReason);
        }
      } catch (error) {
        if (!ignore) {
          setSlots([]);
          setClosedReason('Could not load free times, please try again');
        }
        console.error('Error fetching slots:', error);
      }
    };

    fetchSlots();
    return () => {
      ignore = true;
    };
  }, [date, serviceId]);
  if (!date || !serviceId) return {slots: [], closedReason: null};
  return {slots, closedReason};
};

const useBackToTop = (threshold = 300) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setIsVisible(window.scrollY > threshold);

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, {passive: true});
    return () => window.removeEventListener('scroll', updateVisibility);
  }, [threshold]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  return {isVisible, scrollToTop};
};

const useClosedDays = () => {
  const [closedDays, setClosedDays] = useState([]);

  useEffect(() => {
    const fetchClosedDays = async () => {
      try {
        setClosedDays(await fetchData(AUTH_API + '/holidays/closed-days'));
      } catch (error) {
        setClosedDays([]);
        console.error('Error fetching closed days:', error);
      }
    };

    fetchClosedDays();
  }, []);

  return closedDays;
};

export {useAuthentication, useUser, useServices, useServiceAdmin, useBooking, useVehicles, useHolidays, useSlots, useBackToTop, useClosedDays};
