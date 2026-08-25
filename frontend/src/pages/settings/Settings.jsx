import { useEffect, useState } from 'react'
import { FiCheck, FiImage, FiRefreshCw, FiSave, FiUploadCloud, FiExternalLink } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { getAdmissionSettings, updateAdmissionSettings } from '../../services/admissionService'
import { getSettings, updateSettings } from '../../services/settingsService'
import ErrorMessage from '../../components/common/ErrorMessage'
import Loading from '../../components/common/Loading'
import '../../settings.css'

const apiOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')
const mediaUrl = (value) => value ? (value.startsWith('http') ? value : `${apiOrigin}${value}`) : ''
const initialSchool = { school_name: '', address: '', phone: '', email: '', website: '', principal_name: '', logo: null }

function Settings() {
  const [school, setSchool] = useState(initialSchool)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')
  const [admission, setAdmission] = useState({ start_date: '', end_date: '', open: false })
  const [loading, setLoading] = useState(true)
  const [savingSchool, setSavingSchool] = useState(false)
  const [savingAdmission, setSavingAdmission] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [schoolResponse, admissionResponse] = await Promise.all([getSettings(), getAdmissionSettings()])
      setSchool({ ...initialSchool, ...(schoolResponse.data || {}) })
      setAdmission({ start_date: '', end_date: '', open: false, ...(admissionResponse.data || {}) })
      setLogoFile(null); setLogoPreview('')
    } catch (requestError) { setError(requestError.response?.data?.message || 'Settings could not be loaded.') } finally { setLoading(false) }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [])

  const chooseLogo = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('School logo must be a JPG, PNG, or WEBP image.'); event.target.value = ''; return }
    if (file.size > 2 * 1024 * 1024) { setError('School logo must be 2 MB or smaller.'); event.target.value = ''; return }
    setLogoFile(file); setLogoPreview(URL.createObjectURL(file)); setError(''); setNotice('')
  }
  const saveSchool = async (event) => {
    event.preventDefault(); setSavingSchool(true); setError('')
    try { const response = await updateSettings(school, logoFile); setSchool({ ...school, ...(response.data || {}) }); setLogoFile(null); setLogoPreview(''); setNotice('School profile and logo saved successfully.') } catch (requestError) { setError(requestError.response?.data?.message || 'School profile could not be saved.') } finally { setSavingSchool(false) }
  }
  const saveAdmission = async (event) => {
    event.preventDefault(); setSavingAdmission(true); setError('')
    try { const response = await updateAdmissionSettings({ start_date: admission.start_date || '', end_date: admission.end_date || '' }); setAdmission(response.data || admission); setNotice('Online admission window saved successfully.') } catch (requestError) { setError(requestError.response?.data?.message || 'Admission window could not be saved.') } finally { setSavingAdmission(false) }
  }
  if (loading) return <Loading label="Loading settings..." />
  const currentLogo = logoPreview || mediaUrl(school.logo)
  return <div className="container-fluid p-0 settings-page"><div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4"><div><div className="text-uppercase small fw-semibold text-primary mb-1">Administration</div><h1 className="h3 mb-1">Settings</h1><p className="text-secondary mb-0">Manage school details and public admission availability.</p></div><div className="d-flex gap-2"><Link className="btn btn-outline-primary" to="/settings/website">Edit website <FiExternalLink /></Link><button className="btn btn-light" onClick={load} aria-label="Refresh settings"><FiRefreshCw /></button></div></div>{notice && <div className="alert alert-success d-flex align-items-center gap-2"><FiCheck /> {notice}</div>}{error && <ErrorMessage message={error} />}<div className="row g-4"><div className="col-xl-7"><form className="card border-0 shadow-sm" onSubmit={saveSchool}><div className="card-header bg-white py-3"><h2 className="h6 mb-1">School profile</h2><p className="small text-secondary mb-0">These details and the logo are used on certificates and school communications.</p></div><div className="card-body row g-3"><div className="col-12"><label className="form-label">School logo</label><div className="school-logo-uploader"><div className="school-logo-preview">{currentLogo ? <img src={currentLogo} alt="School logo preview" /> : <FiImage />}</div><div><label className="btn btn-outline-primary btn-sm mb-2"><FiUploadCloud className="me-1" /> {currentLogo ? 'Change logo' : 'Upload logo'}<input className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseLogo} /></label><p className="small text-secondary mb-1">PNG, JPG, or WEBP. Maximum size 2 MB.</p><p className="small text-secondary mb-0">The logo will appear on printed certificates.</p>{logoFile && <div className="small text-success mt-2"><FiCheck className="me-1" />{logoFile.name} selected. Save the profile to upload it.</div>}</div></div></div><div className="col-12"><label className="form-label">School name <span className="text-danger">*</span></label><input className="form-control" required value={school.school_name} onChange={(event) => setSchool({ ...school, school_name: event.target.value })} /></div><div className="col-12"><label className="form-label">Address</label><textarea className="form-control" rows="3" value={school.address || ''} onChange={(event) => setSchool({ ...school, address: event.target.value })} /></div><div className="col-md-6"><label className="form-label">Phone</label><input className="form-control" value={school.phone || ''} onChange={(event) => setSchool({ ...school, phone: event.target.value })} /></div><div className="col-md-6"><label className="form-label">Email</label><input type="email" className="form-control" value={school.email || ''} onChange={(event) => setSchool({ ...school, email: event.target.value })} /></div><div className="col-md-6"><label className="form-label">Website</label><input type="url" className="form-control" placeholder="https://example.com" value={school.website || ''} onChange={(event) => setSchool({ ...school, website: event.target.value })} /></div><div className="col-md-6"><label className="form-label">Principal / head teacher</label><input className="form-control" value={school.principal_name || ''} onChange={(event) => setSchool({ ...school, principal_name: event.target.value })} /></div></div><div className="card-footer bg-white text-end"><button className="btn btn-primary" disabled={savingSchool}><FiSave className="me-1" />{savingSchool ? 'Saving...' : 'Save school profile'}</button></div></form></div><div className="col-xl-5"><form className="card border-0 shadow-sm" onSubmit={saveAdmission}><div className="card-header bg-white py-3 d-flex justify-content-between align-items-start gap-2"><div><h2 className="h6 mb-1">Online admission window</h2><p className="small text-secondary mb-0">Public applicants can submit only during this period.</p></div><span className={`badge ${admission.open ? 'text-bg-success' : 'text-bg-secondary'}`}>{admission.open ? 'Open' : 'Closed'}</span></div><div className="card-body"><label className="form-label">Start date</label><input type="date" className="form-control mb-3" value={admission.start_date || ''} onChange={(event) => setAdmission({ ...admission, start_date: event.target.value })} /><label className="form-label">End date</label><input type="date" className="form-control" value={admission.end_date || ''} onChange={(event) => setAdmission({ ...admission, end_date: event.target.value })} /><p className="small text-secondary mt-3 mb-0">Clear both dates to close online admissions.</p></div><div className="card-footer bg-white text-end"><button className="btn btn-primary" disabled={savingAdmission}><FiSave className="me-1" />{savingAdmission ? 'Saving...' : 'Save admission window'}</button></div></form></div></div></div>
}
export default Settings
