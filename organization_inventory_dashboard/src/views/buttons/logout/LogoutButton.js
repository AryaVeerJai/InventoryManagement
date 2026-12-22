import React from 'react';
import { CButton } from '@coreui/react'; // Assuming you're using CoreUI components
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {

    const navigate = useNavigate();
    const logout = () => {
        // Remove token and user data from localStorage (or sessionStorage)
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      
        // Optionally, you can also clear Redux state if you're using Redux for auth management
        // dispatch(logoutAction()); // Uncomment if you are using Redux for global state
      
        // Redirect user to login page
        navigate('/login');
      };

  return (
    <CButton style={{paddingBottom: "5px", paddingTop: "0"}} onClick={logout}>
      Logout
    </CButton>
  );
};

export default LogoutButton;
