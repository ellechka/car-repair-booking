import {fetchData} from '../utils/fetchData';

const AUTH_API = import.meta.env.VITE_AUTH_API;

// Hook for the contact page

const useContact = () => {
  const postContactMessage = async (inputs) => {
    // Get the token from localStorage if it exists
    const token = localStorage.getItem('token');
    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && {Authorization: 'Bearer ' + token}),
      },
      body: JSON.stringify(inputs),
    };
    return await fetchData(AUTH_API + '/contact', fetchOptions);
  };

  return {postContactMessage};
};

export {useContact};
