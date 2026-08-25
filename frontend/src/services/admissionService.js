import api from './api'
export const submitAdmission = async (data) => (await api.post('/admissions', data)).data
export const getAdmissions = async (params = {}) => (await api.get('/admissions', { params })).data
export const getAdmission = async (id) => (await api.get(`/admissions/${id}`)).data
export const approveAdmission = async (id) => (await api.put(`/admissions/${id}/approve`)).data
export const rejectAdmission = async (id) => (await api.put(`/admissions/${id}/reject`)).data
export const getAdmissionOptions = async () => (await api.get('/admissions/options')).data
export const getAdmissionSettings = async () => (await api.get('/admissions/settings')).data
export const updateAdmissionSettings = async (data) => (await api.put('/admissions/settings', data)).data
