import api from './api'

export const getStudents = async (params = {}) => (await api.get('/students', { params })).data
export const getStudent = async (id) => (await api.get(`/students/${id}`)).data
export const createStudent = async (formData) => (await api.post('/students', formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data
export const updateStudent = async (id, formData) => (await api.put(`/students/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data
export const deleteStudent = async (id) => (await api.delete(`/students/${id}`)).data
export const promoteStudents = async (payload) => (await api.post('/student-promotions', payload)).data
