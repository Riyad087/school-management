import api from './api'

export const getCertificates = async (params = {}) => (await api.get('/certificates', { params })).data
export const getCertificate = async (id) => (await api.get(`/certificates/${id}`)).data
export const issueCertificate = async (data) => (await api.post('/certificates', data)).data
export const deleteCertificate = async (id) => (await api.delete(`/certificates/${id}`)).data
export const verifyCertificate = async (number) => (await api.get(`/certificates/verify/${encodeURIComponent(number)}`)).data
export const getCertificateTypes = async () => (await api.get('/certificates/types')).data
