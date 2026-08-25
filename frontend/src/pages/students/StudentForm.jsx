import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiCheck, FiUpload } from 'react-icons/fi'
import { getAcademicItems } from '../../services/academicService'
import { createStudent, getStudent, updateStudent } from '../../services/studentService'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'

const initial = { first_name: '', last_name: '', date_of_birth: '', gender: '', blood_group: '', phone: '', email: '', address: '', father_name: '', father_phone: '', mother_name: '', mother_phone: '', guardian_name: '', guardian_phone: '', admission_no: '', academic_year_id: '', class_id: '', section_id: '', roll_no: '', previous_school: '', status: 'active', birth_certificate: '', father_nid_card: '', mother_nid_card: '' }
const sections = [
  { title: 'Personal information', copy: 'Basic details and identification', fields: [['first_name', 'First name', 'text', true], ['last_name', 'Last name'], ['date_of_birth', 'Date of birth', 'date'], ['gender', 'Gender', 'select'], ['blood_group', 'Blood group']] },
  { title: 'Contact information', copy: 'How the school can contact this student', fields: [['phone', 'Phone number', 'tel', true], ['email', 'Email address', 'email'], ['address', 'Address', 'textarea']] },
  { title: 'Parent and guardian information', copy: 'Primary family contacts', fields: [['father_name', 'Father name'], ['father_phone', 'Father phone', 'tel'], ['mother_name', 'Mother name'], ['mother_phone', 'Mother phone', 'tel'], ['guardian_name', 'Guardian name'], ['guardian_phone', 'Guardian phone', 'tel']] },
  { title: 'Academic information', copy: 'Choose the academic year, class, section, and roll number for this student', fields: [['admission_no', 'Admission number', 'text', true], ['academic_year_id', 'Academic year', 'academic_year', true], ['class_id', 'Class', 'class', true], ['section_id', 'Section', 'section', true], ['roll_no', 'Roll number', 'number'], ['previous_school', 'Previous school'], ['status', 'Status', 'status']] },
  { title: 'Identity documents', copy: 'Upload images of the student birth certificate and parent NID cards', fields: [['birth_certificate', 'Student birth certificate', 'document'], ['father_nid_card', 'Father NID card picture', 'document'], ['mother_nid_card', 'Mother NID card picture', 'document']] },
]

function StudentForm() {
  const { id } = useParams()
  const edit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [options, setOptions] = useState({ years: [], classes: [], sections: [] })
  const [photo, setPhoto] = useState(null)
  const [documents, setDocuments] = useState({ birth_certificate: null, father_nid_card: null, mother_nid_card: null })
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [years, classes, sectionItems, studentResponse] = await Promise.all([
          getAcademicItems('academic-years'),
          getAcademicItems('classes'),
          getAcademicItems('sections'),
          edit ? getStudent(id) : Promise.resolve(null),
        ])
        if (!active) return
        const lookup = { years: years.data || [], classes: classes.data || [], sections: sectionItems.data || [] }
        setOptions(lookup)
        if (edit) {
          const student = studentResponse.data || studentResponse.student || studentResponse
          setForm({ ...initial, ...student, academic_year_id: student.academic_year_id || student.academic_session_id || '' })
          if (student.photo) setPreview(student.photo)
        } else {
          const activeYear = lookup.years.find((year) => year.status === 'active') || lookup.years[0]
          if (activeYear) setForm((current) => ({ ...current, academic_year_id: String(activeYear.id) }))
        }
        setError('')
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || 'Academic options or student details could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [edit, id])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const choosePhoto = (file) => { setPhoto(file); if (file) setPreview(URL.createObjectURL(file)) }
  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value ?? ''))
    if (photo) data.append('photo', photo)
    Object.entries(documents).forEach(([key, file]) => { if (file) data.append(key, file) })
    try {
      if (edit) await updateStudent(id, data)
      else await createStudent(data)
      navigate('/students')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Student could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const renderField = ([key, label, type = 'text', required = false]) => {
    const lookup = type === 'academic_year' ? options.years : type === 'class' ? options.classes : type === 'section' ? options.sections : null
    if (lookup) {
      return <div className="col-md-6" key={key}>
        <label className="form-label">{label}<span className="required-mark">*</span></label>
        <select required={required} className="form-select" value={form[key]} onChange={(event) => update(key, event.target.value)}>
          <option value="">Select {label.toLowerCase()}</option>
          {lookup.map((item) => <option value={item.id} key={item.id}>{type === 'academic_year' ? (item.title || item.year) : type === 'class' ? item.class_name : item.section_name}</option>)}
        </select>
      </div>
    }
    if (type === 'document') return <div className="col-md-6" key={key}><label className="form-label">{label}</label><input className="form-control" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setDocuments((current) => ({ ...current, [key]: event.target.files?.[0] || null }))} /><small className="text-secondary">{documents[key]?.name || (form[key] ? 'Document already uploaded' : 'PNG, JPG, or WEBP image')}</small></div>
    return <div className={type === 'textarea' ? 'col-12' : 'col-md-6'} key={key}>
      <label className="form-label">{label}{required && <span className="required-mark">*</span>}</label>
      {type === 'textarea' ? <textarea className="form-control" rows="3" value={form[key] || ''} onChange={(event) => update(key, event.target.value)} /> : type === 'select' ? <select className="form-select" value={form[key] || ''} onChange={(event) => update(key, event.target.value)}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select> : type === 'status' ? <select className="form-select" value={form[key] || 'active'} onChange={(event) => update(key, event.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="transferred">Transferred</option><option value="graduated">Graduated</option></select> : <input required={required} type={type} min={type === 'number' ? 1 : undefined} className="form-control" value={form[key] || ''} onChange={(event) => update(key, event.target.value)} />}
    </div>
  }

  if (loading) return <Loading label="Loading student form..." />
  return <div className="container-fluid p-0 student-form-page">
    <div className="page-heading-row"><div><Link to="/students" className="back-link"><FiArrowLeft /> Back to students</Link><h2 className="h4 mb-1">{edit ? 'Edit student' : 'Add student'}</h2><p className="text-secondary mb-0 small">Complete each section before saving this student record.</p></div><span className="form-progress"><FiCheck /> All fields are saved securely</span></div>
    {error && <ErrorMessage message={error} />}
    <form onSubmit={submit}>
      <section className="form-section card border-0 shadow-sm mb-3"><div className="form-section-heading"><div><h3>Profile photo</h3><p>Use a clear passport-style image.</p></div><label className="photo-upload"><span className="photo-preview">{preview ? <img src={preview} alt="Selected student" /> : <FiUpload />}</span><span><strong>{photo ? photo.name : 'Choose photo'}</strong><small>PNG, JPG or WEBP</small></span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => choosePhoto(event.target.files?.[0])} /></label></div></section>
      {sections.map((section) => <section className="form-section card border-0 shadow-sm mb-3" key={section.title}><div className="form-section-heading"><div><h3>{section.title}</h3><p>{section.copy}</p></div></div><div className="card-body row g-3">{section.fields.map(renderField)}</div></section>)}
      <div className="form-actions"><Link className="btn btn-light" to="/students">Cancel</Link><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving student...' : edit ? 'Update student' : 'Save student'}</button></div>
    </form>
  </div>
}

export default StudentForm
