import React, { Suspense, useEffect } from 'react'
// import { HashRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
// import { BrowserRouter as Router, Route, Routes, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { CSpinner, useColorModes } from '@coreui/react'
import './scss/style.scss'

// We use those styles to show code examples, you should remove them in your application.
import './scss/examples.scss'

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

// Pages
const Login = React.lazy(() => import('./views/pages/login/Login'))
const Register = React.lazy(() => import('./views/pages/register/Register'))
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500 = React.lazy(() => import('./views/pages/page500/Page500'))
import PrivateRoute from './PrivateRoute';

const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  const storedTheme = useSelector((state) => state.theme)
  // const navigate = useNavigate()
  

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }

    if (isColorModeSet()) {
      return
    }

    setColorMode(storedTheme)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

    // Authentication check function
    const checkAuth = () => {
      const token = localStorage.getItem('authToken')
      if (!token) {
        // console.log("Token is Found!!")
        navigate('/login') // Redirect to login if no token is found
        return false
      }
      return true
    }

  return (
    <BrowserRouter>
    {/* <Router> */}
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        {/* <Routes>
          <Route exact path="/login" name="Login Page" element={<Login />} />
          <Route exact path="/register" name="Register Page" element={<Register />} />
          <Route exact path="/404" name="Page 404" element={<Page404 />} />
          <Route exact path="/500" name="Page 500" element={<Page500 />} />
          <Route path="*" name="Home" element={<DefaultLayout />} />
        </Routes> */}
         <Routes>
          {/* Public Routes */}
          <Route exact path="/login" name="Login Page" element={<Login />} />
          <Route exact path="/register" name="Register Page" element={<Register />} />
          <Route exact path="/404" name="Page 404" element={<Page404 />} />
          <Route exact path="/500" name="Page 500" element={<Page500 />} />

          {/* Protected Routes */}
          <Route
            path="*"
            name="Dashboard"
            // element={checkAuth() ? <DefaultLayout /> : null} // Only render if authenticated
            element={<PrivateRoute element={DefaultLayout} />} // Use PrivateRoute for protected routes
          />

          {/* Catch-all route */}
          <Route path="*" name="Home" element={<DefaultLayout />} />
        </Routes>
      </Suspense>
    {/* </Router> */}
    </BrowserRouter>
  )
}

export default App
