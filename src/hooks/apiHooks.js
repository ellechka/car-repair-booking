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

  return {postUser, getUserByToken, patchProfile};
};

const useServices = () => {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData(AUTH_API + '/services')
      .then((data) => setServices(data))
      .catch((err) => setError(err.message));
  }, []);

  return {services, error};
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


export {useAuthentication, useUser, useServices, useBooking};
