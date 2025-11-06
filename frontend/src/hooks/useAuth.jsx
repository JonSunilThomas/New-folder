/*
================================================================================
File: /frontend/src/hooks/useAuth.js
Description: A custom hook to provide easy access to the AuthContext.
================================================================================
*/
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const useAuth = () => {
  return useContext(AuthContext);
};

export default useAuth;
