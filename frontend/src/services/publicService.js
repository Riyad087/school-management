import api from './api'

export const getPublicHomepage = async () => (await api.get('/public/homepage', { params: { _: Date.now() }, headers: { 'Cache-Control': 'no-cache' } })).data
export const getPublicNotices = async () => (await api.get('/public/notices', { params: { _: Date.now() }, headers: { 'Cache-Control': 'no-cache' } })).data
