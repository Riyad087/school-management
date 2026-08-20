import api from './api'
export const getTeachers = async (params = {}) => (await api.get('/teachers', { params })).data
export const getTeacher = async (id) => (await api.get(`/teachers/${id}`)).data
export const createTeacher = async (data) => (await api.post('/teachers', data, { headers: { 'Content-Type': 'multipart/form-data' } })).data
export const updateTeacher = async (id, data) => (await api.put(`/teachers/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })).data
export const deleteTeacher = async (id) => (await api.delete(`/teachers/${id}`)).data
export const getAssignments = async () => (await api.get('/teacher-assignments')).data
export const createAssignment = async (data) => (await api.post('/teacher-assignments', data)).data
export const deleteAssignment = async (id) => (await api.delete(`/teacher-assignments/${id}`)).data
