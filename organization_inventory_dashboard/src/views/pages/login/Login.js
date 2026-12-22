import React, { useState } from 'react'
import { Link, unstable_HistoryRouter, useNavigate } from 'react-router-dom'
import logo from '../../../assets/images/wattn_logo_main.webp';
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CCardText
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import { Navigate } from 'react-router-dom'
import { api } from '../../../services/api'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Login = () => {
  const navigate = useNavigate() 
  const token = localStorage.getItem('authToken') // Check if the token exists in localStorage
  
  // If there's no token, redirect to login page
  if (token) {
    return <Navigate to="/dashboard" replace /> // Use Navigate for redirection
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  

  // const handleLogin = async (e) => {
  //   e.preventDefault()

  //   // Set loading state to true
  //   setLoading(true)

  //   try {
  //     const response = await fetch(`${API_BASE_URL}/login`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         email,
  //         password,
  //       }),
  //     })

  //     // Parse the response JSON
  //     const data = await response.json()
  //     console.log(data)

  //     // Handle successful login
  //     if (response.ok && data.success) {
  //       // Save the token in localStorage or sessionStorage (you can choose based on your requirement)
  //       localStorage.setItem('authToken', data.token)

  //       // Optionally, save user info in localStorage as well
  //       localStorage.setItem('user', JSON.stringify(data.user))

  //       localStorage.setItem("role", data.user.role)

  //       localStorage.setItem("organizationId", data.user._id)

  //       // Redirect user to the dashboard or home page
  //       navigate('/dashboard')
  //     } else {
  //       // If login fails, show an error message
  //       setError(data.message || 'Invalid credentials or server error')
  //     }
  //   } catch (err) {
  //     // Handle network or unexpected errors
  //     setError('An error occurred while logging in')
  //   } finally {
  //     // Set loading state to false
  //     setLoading(false)
  //   }
  // }

  const handleLogin = async (e) => {
  e.preventDefault();

  setLoading(true);
  setError("");

  try {
    // ✅ Use centralized API service
    const data = await api.login({
      email,
      password,
    });

    // console.log(data);

    // ✅ Save auth data
    localStorage.setItem(
      "authToken",
      data.token
    );

    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    localStorage.setItem(
      "role",
      data.user.role
    );

    localStorage.setItem(
      "organizationId",
      data.user._id
    );

    // ✅ Redirect
    navigate("/dashboard");

  } catch (err) {
    console.error(err);

    setError(
      err.message ||
      "Invalid credentials or server error"
    );

  } finally {
    setLoading(false);
  }
};

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer className="text-center">
        <img  width={"20%"} src={logo}></img>
        <CRow className="mt-4 justify-content-center">
          <CCol md={8}>
            <CCardGroup>
              <CCard className="p-4">
                <CCardBody>
                  <CForm onSubmit={handleLogin}>
                    <h1>Login</h1>
                    <p className="text-body-secondary">Sign In to your account</p>
                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput 
                      placeholder="Username" 
                      autoComplete="username" 
                      onChange={(e) => setEmail(e.target.value)}
                      />
                    </CInputGroup>
                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </CInputGroup>
                    <CRow>
                      <CCol className='text-start' xs={6}>
                        {/* <CButton color="primary" className="px-4">
                          Login
                        </CButton> */}
                        <CButton color="primary" className="px-4" type="submit" disabled={loading}>
                          {loading ? 'Logging in...' : 'Login'}
                        </CButton>
                      </CCol>
                      <CCol xs={6} className="text-end">
                        <CButton color="link" className="px-0">
                          Forgot password?
                        </CButton>
                      </CCol>
                    </CRow>
                  </CForm>
                </CCardBody>
              </CCard>
              {/* <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
                <CCardBody className="text-center">
                  <div>
                    <h2>Sign up</h2>
                    <p>
                      Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod
                      tempor incididunt ut labore et dolore magna aliqua.
                    </p>
                    <Link to="/register">
                      <CButton color="primary" className="mt-3" active tabIndex={-1}>
                        Global Setup!
                      </CButton>
                    </Link>
                  </div>
                </CCardBody>
              </CCard> */}
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
