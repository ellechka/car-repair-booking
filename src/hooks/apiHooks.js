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
  const postUser = async (inputs) => {
    const fetchOptions = {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(inputs),
    };
    return await fetchData(AUTH_API + '/users', fetchOptions);
  };
  const getUserByToken = async (token) => {
    const result = await fetchData(AUTH_API + '/auth/me', {
      headers: {Authorization: 'Bearer ' + token},
    });
    return result.user;
  };
  return {postUser, getUserByToken};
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

  return {createService, updateService, deleteService};
};

const useBooking = () => {
  const postBooking = async (inputs) => {
    const fetchOptions = {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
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
      console.log('Error fetching slots:', error);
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

export {useAuthentication, useUser, useServices, useServiceAdmin, useBooking, useHolidays, useSlots};
