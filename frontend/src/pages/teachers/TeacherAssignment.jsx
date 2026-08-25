/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { FiPlus, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import { getAcademicItems } from '../../services/academicService'
import { createAssignment, deleteAssignment, getAssignments, getTeachers } from '../../services/teacherService'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ErrorMessage from '../../components/common/ErrorMessage'
import Loading from '../../components/common/Loading'

const initial = { teacher_id: '', academic_session_id: '', class_id: '', section_id: '', subject_id: '' }
const messageFrom = (error, fallback) => error.response?.data?.message || error.message || fallback

function TeacherAssignment() {
  const [items, setItems] = useState([])
  const [options, setOptions] = useState({ teachers: [], years: [], classes: [], sections: [], subjects: [] })
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [assignments, teachers, years, classes, sections, subjects] = await Promise.all([
        getAssignments(), getTeachers({ limit: 100 }), getAcademicItems('academic-years'), getAcademicItems('classes'), getAcademicItems('sections'), getAcademicItems('subjects'),
      ])
      setItems(assignments.data || [])
      setOptions({ teachers: teachers.data || [], years: years.data || [], classes: classes.data || [], sections: sections.data || [], subjects: subjects.data || [] })
      setError('')
    } catch (requestError) { setError(messageFrom(requestError, 'Teacher assignment data could not be loaded.')) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try { await createAssignment(form); setForm(initial); setNotice('Teacher assignment saved successfully.'); await load() }
    catch (requestError) { setError(messageFrom(requestError, 'Assignment could not be saved.')) }
    finally { setSaving(false) }
  }
  const remove = async () => {
    if (!deleting) return
    try { await deleteAssignment(deleting.id); setDeleting(null); setNotice('Teacher assignment deleted successfully.'); await load() }
    catch (requestError) { setDeleting(null); setError(messageFrom(requestError, 'Assignment could not be deleted.')) }
  }
  const fields = [
    ['teacher_id', 'Teacher', options.teachers, (item) => `${item.first_name} ${item.last_name || ''}`.trim()],
    ['academic_session_id', 'Academic year', options.years, (item) => item.title || item.year],
    ['class_id', 'Class', options.classes, (item) => item.class_name],
    ['section_id', 'Section', options.sections, (item) => item.section_name],
    ['subject_id', 'Subject', options.subjects, (item) => `${item.subject_name}${item.subject_code ? ` (${item.subject_code})` : ''}`],
  ]
  return <div className="container-fluid p-0"><div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4"><div><div className="text-uppercase small fw-semibold text-primary mb-1">Teaching operations</div><h1 className="h3 mb-1">Teacher assignments</h1><p className="text-secondary mb-0">Connect teachers with the subjects and classes they teach.</p></div><button className="btn btn-light" onClick={load} aria-label="Refresh assignments"><FiRefreshCw /></button></div>{notice && <div className="alert alert-success">{notice}</div>}{error && <ErrorMessage message={error} />}<form className="card border-0 shadow-sm mb-4" onSubmit={submit}><div className="card-body"><div className="row g-3">{fields.map(([key, label, values, text]) => <div className="col-md" key={key}><label className="form-label" htmlFor={`assignment-${key}`}>{label}</label><select id={`assignment-${key}`} className="form-select" required value={form[key]} onChange={(event) => setField(key, event.target.value)}><option value="">Select {label.toLowerCase()}</option>{values.map((item) => <option key={item.id} value={item.id}>{text(item)}</option>)}</select></div>)}<div className="col-12 d-flex justify-content-end"><button className="btn btn-primary d-inline-flex align-items-center gap-2" disabled={saving}><FiPlus /> {saving ? 'Saving...' : 'Save assignment'}</button></div></div></div></form>{loading ? <Loading label="Loading assignments..." /> : <div className="card border-0 shadow-sm overflow-hidden"><div className="table-responsive"><table className="table align-middle mb-0"><thead className="table-light"><tr><th>Teacher</th><th>Academic year</th><th>Class</th><th>Section</th><th>Subject</th><th className="text-end">Action</th></tr></thead><tbody>{items.length ? items.map((item) => <tr key={item.id}><td>{item.teacher_name}</td><td>{item.academic_year || '-'}</td><td>{item.class_name || '-'}</td><td>{item.section_name || '-'}</td><td>{item.subject_name || '-'}</td><td className="text-end"><button className="btn btn-sm btn-light text-danger" onClick={() => setDeleting(item)} aria-label="Delete assignment"><FiTrash2 /></button></td></tr>) : <tr><td colSpan="6" className="text-center text-secondary py-5">No assignments found.</td></tr>}</tbody></table></div></div>}<ConfirmDialog open={Boolean(deleting)} title="Delete assignment?" message="This teacher assignment will be removed." onConfirm={remove} onCancel={() => setDeleting(null)} /></div>
}
export default TeacherAssignment
