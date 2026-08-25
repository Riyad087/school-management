import api from './api'

export const getNotices = async (params = {}) => (await api.get('/notices', { params })).data
export const getNotice = async (id) => (await api.get(`/notices/${id}`)).data
export const createNotice = async (data) => (await api.post('/notices', data)).data
export const updateNotice = async (id, data) => (await api.put(`/notices/${id}`, data)).data
export const deleteNotice = async (id) => (await api.delete(`/notices/${id}`)).data
export const getPublicNotices = async () => (await api.get('/public/notices')).data
