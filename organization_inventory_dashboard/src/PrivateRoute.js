import React from 'react'
import { Navigate } from 'react-router-dom'

const PrivateRoute = ({ element: Component, ...rest }) => {
  const token = localStorage.getItem('authToken') // Check if the token exists in localStorage

  // If there's no token, redirect to login page
  if (!token) {
    return <Navigate to="/login" replace /> // Use Navigate for redirection
  }

  // If authenticated, render the component
  return <Component {...rest} />
}

export default PrivateRoute
