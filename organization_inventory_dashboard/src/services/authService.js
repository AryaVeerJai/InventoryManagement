export const loginUser = async (email, password) => {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return response.json()
}



export const registerUser = async (email, password) => {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role: 'admin', phoneNo: '1234567890' }),
  })

  return response.json()
}