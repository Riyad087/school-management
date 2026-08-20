import api from './api'
export const submitAdmission = async (data) => (await api.post('/admissions', data, { headers: { 'Content-Type': 'multipart/form-data' } })).data
export const getAdmissions = async (params = {}) => (await api.get('/admissions', { params })).data
export const getAdmission = async (id) => (await api.get(`/admissions/${id}`)).data
export const approveAdmission = async (id) => (await api.put(`/admissions/${id}/approve`)).data
export const rejectAdmission = async (id) => (await api.put(`/admissions/${id}/reject`)).data
