import api from './api'
export const getAcademicItems = async (type, params = {}) => (await api.get(`/${type}`, { params })).data
export const createAcademicItem = async (type, data) => (await api.post(`/${type}`, data)).data
export const updateAcademicItem = async (type, id, data) => (await api.put(`/${type}/${id}`, data)).data
export const deleteAcademicItem = async (type, id) => (await api.delete(`/${type}/${id}`)).data
