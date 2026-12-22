import React, { useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
  CToaster,
  CToast,
  CToastHeader,
  CToastBody,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cilEnvelopeClosed } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const GlobalSetup = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [loading, setLoading] = useState(false)
  const [toasts, setToasts] = useState([])

  // Toast helper
  const showToast = (message, color = 'danger') => {
    const newToast = (
      <CToast autohide visible color={color}>
        <CToastHeader closeButton>
          <strong className="me-auto">
            {color === 'success' ? 'Success' : 'Error'}
          </strong>
        </CToastHeader>
        <CToastBody>{message}</CToastBody>
      </CToast>
    )
    setToasts((prev) => [...prev, newToast])
  }

  // Handle input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Validation
  const validate = () => {
    const { name, email, password, confirmPassword } = formData

    if (!name.trim()) return 'Full name is required'
    if (!email.trim()) return 'Email is required'

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) return 'Invalid email format'

    if (password.length < 6) return 'Password must be at least 6 characters'

    if (password !== confirmPassword) return 'Passwords do not match'

    return null
  }

  // Submit
  const handleRegister = async (e) => {
    e.preventDefault()

    const error = validate()
    if (error) {
      showToast(error, 'danger')
      return
    }

    setLoading(true)

    // console.log('Registering user with data:', formData) // Debug log

    try {
      const response = await fetch(`${API_BASE_URL}/user/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        localStorage.setItem('authToken', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        showToast('Account created successfully!', 'success')

        setTimeout(() => navigate('/dashboard'), 1500)
      } else {
        showToast(data.message || 'Registration failed', 'danger')
      }
    } catch (err) {
      showToast('Server error. Please try again.', 'danger')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Toast Container */}
      <CToaster placement="top-end">
        {toasts}
      </CToaster>

      <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
        <CContainer>
          <CRow className="justify-content-center">
            <CCol md={9} lg={7} xl={6}>
              <CCard className="mx-4 shadow-sm">
                <CCardBody className="p-4">
                  <CForm onSubmit={handleRegister}>
                    <h1>Register</h1>
                    <p className="text-body-secondary">Create your account</p>

                    {/* Full Name */}
                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        name="name"
                        placeholder="Full Name"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </CInputGroup>

                    {/* Email */}
                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilEnvelopeClosed} />
                      </CInputGroupText>
                      <CFormInput
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </CInputGroup>

                    {/* Password */}
                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                      />
                    </CInputGroup>

                    {/* Confirm Password */}
                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                    </CInputGroup>

                    {/* Submit */}
                    <div className="d-grid">
                      <CButton type="submit" color="success" disabled={loading}>
                        {loading ? (
                          <>
                            <CSpinner size="sm" className="me-2" />
                            Creating...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </CButton>
                    </div>
                  </CForm>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
        </CContainer>
      </div>
    </>
  )
}

export default GlobalSetup