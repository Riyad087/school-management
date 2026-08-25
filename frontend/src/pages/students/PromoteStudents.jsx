import { useEffect, useMemo, useState } from 'react'
import { FiArrowRight, FiCheckCircle, FiRefreshCw, FiUsers } from 'react-icons/fi'
import { getAcademicItems } from '../../services/academicService'
import { getStudents, promoteStudents } from '../../services/studentService'
import ErrorMessage from '../../components/common/ErrorMessage'
import Loading from '../../components/common/Loading'

const emptyPlacement = { academic_year_id: '', class_id: '', section_id: '' }
const placementComplete = (placement) => Object.values(placement).every(Boolean)
const samePlacement = (first, second) => Object.keys(emptyPlacement).every((key) => String(first[key]) === String(second[key]))

const placementLabel = (placement, options) => {
  const year = options.years.find((item) => String(item.id) === String(placement.academic_year_id))
  const classItem = options.classes.find((item) => String(item.id) === String(placement.class_id))
  const section = options.sections.find((item) => String(item.id) === String(placement.section_id))
  return [year?.title || year?.year || 'Academic year', classItem?.class_name || 'Class', section?.section_name || 'Section'].join(' / ')
}

function PromoteStudents() {
  const [options, setOptions] = useState({ years: [], classes: [], sections: [] })
  const [source, setSource] = useState(emptyPlacement)
  const [destination, setDestination] = useState(emptyPlacement)
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState({})
  const [rolls, setRolls] = useState({})
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let mounted = true
    Promise.all([
      getAcademicItems('academic-years'),
      getAcademicItems('classes'),
      getAcademicItems('sections'),
    ]).then(([years, classes, sections]) => {
      if (!mounted) return
      const next = { years: years.data || [], classes: classes.data || [], sections: sections.data || [] }
      setOptions(next)
      const activeYear = next.years.find((item) => item.status === 'active')
      if (activeYear) setSource((current) => ({ ...current, academic_year_id: String(activeYear.id) }))
    }).catch((requestError) => {
      if (mounted) setError(requestError.response?.data?.message || 'Academic options could not be loaded.')
    }).finally(() => { if (mounted) setLoadingOptions(false) })
    return () => { mounted = false }
  }, [])

  const selectedStudents = useMemo(() => students.filter((student) => selected[student.id]), [students, selected])
  const clearRoster = () => { setStudents([]); setSelected({}); setRolls({}) }
  const chooseSource = (key, value) => { setSource((current) => ({ ...current, [key]: value })); clearRoster(); setSuccess(''); setError('') }
  const chooseDestination = (key, value) => { setDestination((current) => ({ ...current, [key]: value })); setSuccess(''); setError('') }

  const loadStudents = async () => {
    setError(''); setSuccess('')
    if (!placementComplete(source)) { setError('Choose the current academic year, class, and section first.'); return }
    setLoading(true)
    try {
      const response = await getStudents({ academic_year_id: source.academic_year_id, class_id: source.class_id, section_id: source.section_id, placement_status: 'active', limit: 200 })
      const rows = response.data || []
      setStudents(rows)
      setSelected(Object.fromEntries(rows.map((student) => [student.id, false])))
      setRolls(Object.fromEntries(rows.map((student) => [student.id, student.roll_no || ''])))
      if (!rows.length) setError('No active students were found in this placement.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Students could not be loaded.')
      clearRoster()
    } finally { setLoading(false) }
  }

  const submit = async () => {
    setError(''); setSuccess('')
    if (!placementComplete(destination)) { setError('Choose the new academic year, class, and section first.'); return }
    if (samePlacement(source, destination)) { setError('The new placement must be different from the current placement.'); return }
    if (!selectedStudents.length) { setError('Select at least one student to promote.'); return }
    if (selectedStudents.some((student) => rolls[student.id] && !/^\d+$/.test(String(rolls[student.id])))) { setError('New roll numbers must contain digits only.'); return }
    setSaving(true)
    try {
      await promoteStudents({
        from_academic_year_id: source.academic_year_id, from_class_id: source.class_id, from_section_id: source.section_id,
        to_academic_year_id: destination.academic_year_id, to_class_id: destination.class_id, to_section_id: destination.section_id,
        students: selectedStudents.map((student) => ({ student_id: student.id, roll_no: rolls[student.id] || null })),
      })
      setSuccess(`${selectedStudents.length} student${selectedStudents.length === 1 ? '' : 's'} promoted successfully.`)
      clearRoster()
    } catch (requestError) { setError(requestError.response?.data?.message || 'Promotions could not be saved.') }
    finally { setSaving(false) }
  }

  const placementFields = (value, prefix, onChange) => <div className="row g-3">
    <div className="col-md-4"><label className="form-label" htmlFor={`${prefix}-year`}>Academic year</label><select id={`${prefix}-year`} className="form-select" value={value.academic_year_id} onChange={(event) => onChange('academic_year_id', event.target.value)}><option value="">Select year</option>{options.years.map((item) => <option key={item.id} value={item.id}>{item.title || item.year}{item.status === 'active' ? ' (Active)' : ''}</option>)}</select></div>
    <div className="col-md-4"><label className="form-label" htmlFor={`${prefix}-class`}>Class</label><select id={`${prefix}-class`} className="form-select" value={value.class_id} onChange={(event) => onChange('class_id', event.target.value)}><option value="">Select class</option>{options.classes.map((item) => <option key={item.id} value={item.id}>{item.class_name}</option>)}</select></div>
    <div className="col-md-4"><label className="form-label" htmlFor={`${prefix}-section`}>Section</label><select id={`${prefix}-section`} className="form-select" value={value.section_id} onChange={(event) => onChange('section_id', event.target.value)}><option value="">Select section</option>{options.sections.map((item) => <option key={item.id} value={item.id}>{item.section_name}</option>)}</select></div>
  </div>

  if (loadingOptions) return <Loading label="Loading promotion options..." />
  return <div className="container-fluid p-0 promotion-page"><div className="page-heading-row"><div><h2 className="h4 mb-1">Promote students</h2><p className="text-secondary mb-0 small">Select a current placement, choose students, and move them to the next placement.</p></div></div>{error && <ErrorMessage message={error} />}{success && <div className="alert alert-success d-flex gap-2 align-items-center"><FiCheckCircle /> {success}</div>}
    <section className="promotion-placements"><article className="card border-0 shadow-sm"><div className="card-body"><h3>Current placement</h3><p>Only active students from this placement will be listed.</p>{placementFields(source, 'source', chooseSource)}<button type="button" className="btn btn-outline-primary mt-3" onClick={loadStudents} disabled={loading || !placementComplete(source)}><FiRefreshCw className={loading ? 'spin' : ''} /> {loading ? 'Loading students...' : 'Load students'}</button></div></article><span className="promotion-arrow"><FiArrowRight /></span><article className="card border-0 shadow-sm"><div className="card-body"><h3>New placement</h3><p>All selected students will be assigned here.</p>{placementFields(destination, 'destination', chooseDestination)}</div></article></section>
    <section className="card border-0 shadow-sm mt-3"><div className="table-toolbar"><div><strong>Select students</strong><small>{selectedStudents.length} of {students.length} selected</small></div>{students.length > 0 && <label className="select-all"><input type="checkbox" checked={selectedStudents.length === students.length} onChange={(event) => setSelected(Object.fromEntries(students.map((student) => [student.id, event.target.checked])))} /> Select all</label>}</div>{loading ? <Loading label="Loading class roster..." /> : students.length ? <div className="table-responsive"><table className="table align-middle mb-0"><thead className="table-light"><tr><th></th><th>Student</th><th>Admission No.</th><th>Current roll</th><th>New roll number</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><input className="form-check-input" type="checkbox" checked={Boolean(selected[student.id])} onChange={() => setSelected((current) => ({ ...current, [student.id]: !current[student.id] }))} /></td><td><strong>{student.first_name} {student.last_name}</strong></td><td>{student.admission_no || '-'}</td><td>{student.roll_no || '-'}</td><td><input className="form-control form-control-sm" type="number" min="1" disabled={!selected[student.id]} value={rolls[student.id] || ''} onChange={(event) => setRolls((current) => ({ ...current, [student.id]: event.target.value }))} placeholder="Optional" /></td></tr>)}</tbody></table></div> : <div className="promotion-empty"><FiUsers /><strong>Load a source class to select students</strong><span>Choose the current placement above, then load its active roster.</span></div>}</section>
    <section className="promotion-review card border-0 shadow-sm mt-3"><div><small>Current</small><strong>{placementLabel(source, options)}</strong></div><FiArrowRight /><div><small>Next</small><strong>{placementLabel(destination, options)}</strong></div><button type="button" className="btn btn-primary ms-auto" onClick={submit} disabled={saving || !selectedStudents.length}>{saving ? 'Promoting...' : 'Promote selected students'}</button></section>
  </div>
}

export default PromoteStudents
