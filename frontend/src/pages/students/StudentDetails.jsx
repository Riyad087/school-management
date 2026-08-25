import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiEdit2, FiPrinter, FiUser } from 'react-icons/fi'
import { getStudent } from '../../services/studentService'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { useAuth } from '../../context/AuthContext'

const tabs = ['Overview', 'Personal information', 'Parent information', 'Academic history', 'Attendance', 'Exam results', 'Certificates']
const display = (value) => value || 'Not provided'

function StudentDetails() {
  const { user } = useAuth(); const canEdit = ['super_admin', 'admin', 'official'].includes(user?.role)
  const { id } = useParams(); const [student, setStudent] = useState(null); const [activeTab, setActiveTab] = useState('Overview'); const [error, setError] = useState('')
  useEffect(() => { getStudent(id).then((response) => setStudent(response.data || response.student || response)).catch((requestError) => setError(requestError.response?.data?.message || 'Student profile could not be loaded.')) }, [id])
  if (error) return <ErrorMessage message={error} />
  if (!student) return <Loading label="Loading student profile..." />
  const info = (label, value) => <div className="profile-info-item" key={label}><small>{label}</small><strong>{display(value)}</strong></div>
  return <div className="container-fluid p-0 student-profile-page"><div className="page-heading-row"><div><Link to="/students" className="back-link"><FiArrowLeft /> Back to students</Link><h2 className="h4 mb-1">Student profile</h2></div><div className="form-actions">{canEdit && <Link className="btn btn-outline-primary" to={`/students/edit/${id}`}><FiEdit2 /> Edit</Link>}<button className="btn btn-light" onClick={() => window.print()}><FiPrinter /> Print</button></div></div>
    <section className="profile-hero card border-0 shadow-sm"><div className="profile-avatar-large">{student.photo ? <img src={student.photo} alt="" /> : <FiUser />}</div><div className="profile-hero-copy"><span className="status-badge active">{student.status || 'active'}</span><h1>{student.first_name} {student.last_name}</h1><p>Admission No. <strong>{display(student.admission_no)}</strong></p><div className="profile-quick-facts"><span>Class <strong>{display(student.class_name || student.class_id)}</strong></span><span>Section <strong>{display(student.section_name || student.section_id)}</strong></span><span>Roll <strong>{display(student.roll_no)}</strong></span></div></div></section>
    <section className="profile-tabs card border-0 shadow-sm"><div className="tab-list" role="tablist">{tabs.map((tab) => <button type="button" className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)} key={tab}>{tab}</button>)}</div><div className="profile-tab-content">{activeTab === 'Overview' && <><h3>Student overview</h3><p className="text-secondary small">A quick view of the student record and primary contacts.</p><div className="profile-info-grid">{info('Date of birth', student.date_of_birth)}{info('Gender', student.gender)}{info('Blood group', student.blood_group)}{info('Phone', student.phone)}{info('Email', student.email)}{info('Address', student.address)}</div></>}{activeTab === 'Personal information' && <><h3>Personal information</h3><div className="profile-info-grid">{info('First name', student.first_name)}{info('Last name', student.last_name)}{info('Date of birth', student.date_of_birth)}{info('Gender', student.gender)}{info('Blood group', student.blood_group)}{info('Previous school', student.previous_school)}</div></>}{activeTab === 'Parent information' && <><h3>Parent and guardian information</h3><div className="profile-info-grid">{info('Father name', student.father_name)}{info('Father phone', student.father_phone)}{info('Mother name', student.mother_name)}{info('Mother phone', student.mother_phone)}{info('Guardian name', student.guardian_name)}{info('Guardian phone', student.guardian_phone)}</div></>}{activeTab === 'Academic history' && <><h3>Academic history</h3><div className="profile-info-grid">{info('Academic year', student.academic_year_name || student.academic_year_id)}{info('Class', student.class_name || student.class_id)}{info('Section', student.section_name || student.section_id)}{info('Roll number', student.roll_no)}</div></>}{['Attendance', 'Exam results', 'Certificates'].includes(activeTab) && <div className="profile-empty-tab"><strong>{activeTab} will appear here</strong><span>The corresponding API is not available in the current backend yet.</span></div>}</div></section>
  </div>
}
export default StudentDetails
