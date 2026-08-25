import api from './api'

export const getStudents = async (params = {}) => (await api.get('/students', { params })).data
export const getStudent = async (id) => (await api.get(`/students/${id}`)).data
export const createStudent = async (formData) => (await api.post('/students', formData)).data
export const updateStudent = async (id, formData) => (await api.put(`/students/${id}`, formData)).data
export const deleteStudent = async (id) => (await api.delete(`/students/${id}`)).data
export const promoteStudents = async (payload) => (await api.post('/student-promotions', payload)).data
export const importStudents = async (formData) => (await api.post('/students/import', formData)).data
export const exportStudents = async (params = {}) => api.get('/students/export', { params, responseType: 'blob' })
