import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiBookOpen, FiCheckCircle, FiPrinter } from 'react-icons/fi'
import { getCertificate } from '../../services/certificateService'
import { getSettings } from '../../services/settingsService'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'

const apiOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')
const mediaUrl = (value) => value ? (value.startsWith('http') ? value : `${apiOrigin}${value}`) : ''
const formatDate = (value) => value ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`)) : '-'

function CertificateDetails() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [school, setSchool] = useState(null)
  const [logoFailed, setLogoFailed] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getCertificate(id).then((result) => setItem(result.data || result)).catch((e) => setError(e.response?.data?.message || 'Certificate could not be loaded.'))
    getSettings().then((result) => setSchool(result.data || null)).catch(() => setSchool(null))
  }, [id])

  if (error) return <ErrorMessage message={error} />
  if (!item) return <Loading label="Loading certificate..." />

  const photo = mediaUrl(item.photo)
  const schoolName = school?.school_name || 'Mosharef Grammar School'
  const logo = logoFailed ? '' : mediaUrl(school?.logo)
  const locationLine = [school?.address, school?.phone, school?.email].filter(Boolean).join('  |  ')

  return <div className="container-fluid p-0 certificate-page">
    <div className="certificate-toolbar">
      <div><Link to="/certificates" className="back-link"><FiArrowLeft /> Back to certificates</Link><h2 className="h4 mb-1">Certificate preview</h2><p className="small text-secondary mb-0">Review the print layout before issuing this certificate.</p></div>
      <div className="d-flex gap-2"><Link to="/certificates" className="btn btn-light btn-sm">Certificate list</Link><button className="btn btn-primary btn-sm" onClick={() => window.print()}><FiPrinter className="me-1" /> Print certificate</button></div>
    </div>
    <article className="certificate-paper"><div className="certificate-inner">
      <div className="certificate-header">
        <div className={`certificate-crest ${logo ? 'has-logo' : ''}`}>{logo ? <img src={logo} alt={`${schoolName} logo`} style={{ width: '100%', height: '72px', objectFit: 'contain' }} onError={() => setLogoFailed(true)} /> : <><FiBookOpen /><span>ESTD<br />2006</span></>}</div>
        <div className="certificate-school"><h1>{schoolName}</h1><p>A Full Pledged English Version School (Play to SSC)</p><div className="certificate-contact">{locationLine || 'Jail Road, Majidee, Noakhali - 3800'}</div></div>
        <div className="certificate-number"><small>Certificate No.</small><strong>{item.certificate_number}</strong></div>
      </div>
      <div className="certificate-title-band"><span>{item.certificate_type.toUpperCase()}</span></div>
      <div className={`certificate-content ${photo ? 'has-photo' : 'without-photo'}`}>
        {photo && <div className="certificate-photo-wrap"><img src={photo} alt={`${item.first_name} ${item.last_name}`} /><small>Student photograph</small></div>}
        <div className="certificate-copy"><p className="certificate-opening">This is to certify that <strong>{item.first_name} {item.last_name}</strong>, son/daughter of <strong>{item.father_name || 'the parent/guardian'}</strong>{item.mother_name ? <> and <strong>{item.mother_name}</strong></> : ''}, was a regular student of <strong>{schoolName}</strong>.</p><p>The student was enrolled in <strong>{item.class_name || 'the school'}</strong>{item.section_name ? <> , Section <strong>{item.section_name}</strong></> : ''} with admission number <strong>{item.admission_no}</strong>{item.academic_year_name ? <> during <strong>{item.academic_year_name}</strong></> : ''}.</p><div className="certificate-facts"><div><small>Date of birth</small><strong>{formatDate(item.date_of_birth)}</strong></div><div><small>Gender</small><strong>{item.gender || '-'}</strong></div><div><small>Issue date</small><strong>{formatDate(item.issue_date)}</strong></div></div><p>{item.purpose ? <>This certificate is issued upon request for <strong>{item.purpose}</strong>.</> : 'This certificate is issued upon request for official purposes.'} The student maintained good conduct during the period of study.</p></div>
      </div>
      <div className="certificate-verification"><FiCheckCircle /><span>Verify this certificate using certificate number <strong>{item.certificate_number}</strong>.</span></div>
      <div className="certificate-signatures"><div><span></span><strong>Signature of the Principal</strong></div><div><span></span><strong>Date: {formatDate(item.issue_date)}</strong></div></div>
      <div className={`certificate-watermark ${logo ? 'has-logo' : ''}`}>{logo ? <img src={logo} alt="" style={{ width: '105px', height: '105px', objectFit: 'contain', filter: 'grayscale(1)' }} /> : <FiBookOpen />}<span>{schoolName}</span></div>
    </div></article>
  </div>
}

export default CertificateDetails
