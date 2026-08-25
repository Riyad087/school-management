import api from './api'

export const getSettings = async () => (await api.get('/settings')).data
export const updateSettings = async (data, logo) => {
  const formData = new FormData()
  Object.entries(data).forEach(([key, value]) => {
    if (key !== 'logo' && key !== 'id' && key !== 'updated_at') formData.append(key, value ?? '')
  })
  if (logo) formData.append('logo', logo)
  return (await api.put('/settings', formData)).data
}

export const getHomepageSettings = async () => (await api.get('/homepage-settings')).data
export const updateHomepageSettings = async (data, images = {}) => {
  const formData = new FormData()
  Object.entries(data).forEach(([key, value]) => formData.append(key, Array.isArray(value) ? JSON.stringify(value) : (value ?? '')))
  Object.entries(images).forEach(([key, file]) => { if (file) formData.append(key, file) })
  return (await api.put('/homepage-settings', formData)).data
}
