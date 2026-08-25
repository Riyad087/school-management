import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  config.headers = config.headers || {}
  const token = localStorage.getItem('school_auth_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Let the browser add the multipart boundary. Setting this header manually
  // can cause Multer to receive an empty body/file in some browsers.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
    delete config.headers['content-type']
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('school_auth_token')
      localStorage.removeItem('school_auth_user')
    }
    return Promise.reject(error)
  },
)

export default api
