
const API_URL = 'http://localhost:8080'

export const apiFetch = (url, options = {}) => {
  const fullUrl = url.startsWith('http')
    ? url
    : `${API_URL}${url}`

  return fetch(fullUrl, {
    ...options,
    credentials: 'include'
  })
}
