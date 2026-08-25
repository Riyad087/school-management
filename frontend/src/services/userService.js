import api from './api'

export const getUsers = async (params = {}) => (await api.get('/users', { params })).data
export const getUserOptions = async () => (await api.get('/users/options')).data
export const createUser = async (data) => (await api.post('/users', data)).data
export const updateUserStatus = async (id, status) => (await api.patch(`/users/${id}/status`, { status })).data
export const resetUserPassword = async (id, password) => (await api.patch(`/users/${id}/password`, { password })).data
export const deleteUser = async (id) => (await api.delete(`/users/${id}`)).data
