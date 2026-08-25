import api from './api'

export const getAttendanceOptions = async () => (await api.get('/attendance/options')).data
export const getAttendanceRoster = async (params) => (await api.get('/attendance/roster', { params })).data
export const saveAttendance = async (data) => (await api.post('/attendance', data)).data
export const getAttendanceHistory = async (params) => (await api.get('/attendance/history', { params })).data
export const getAttendanceSummary = async (params) => (await api.get('/attendance/summary', { params })).data
