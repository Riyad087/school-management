/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react'
import { FiCheck, FiEdit2, FiPlus, FiRefreshCw, FiSearch, FiTrash2, FiX } from 'react-icons/fi'
import { createAcademicItem, deleteAcademicItem, getAcademicItems, updateAcademicItem } from '../../services/academicService'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ErrorMessage from '../../components/common/ErrorMessage'
import Loading from '../../components/common/Loading'

const definitions = {
  'academic-years': {
    label: 'Academic Year', plural: 'Academic Years', searchPlaceholder: 'Search years or titles',
    fields: [
      { key: 'year', label: 'Year', type: 'text', required: true, placeholder: '2026' },
      { key: 'title', label: 'Title', type: 'text', required: true, placeholder: 'Academic Session 2026' },
      { key: 'start_date', label: 'Start date', type: 'date' },
      { key: 'end_date', label: 'End date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: [['active', 'Active'], ['inactive', 'Inactive']] },
    ],
    columns: [['year', 'Year'], ['title', 'Title'], ['start_date', 'Starts'], ['end_date', 'Ends'], ['status', 'Status']],
  },
  classes: {
    label: 'Class', plural: 'Classes', searchPlaceholder: 'Search classes',
    fields: [{ key: 'class_name', label: 'Class name', type: 'text', required: true, placeholder: 'Class One' }, { key: 'description', label: 'Description', type: 'textarea' }],
    columns: [['class_name', 'Class'], ['description', 'Description']],
  },
  sections: {
    label: 'Section', plural: 'Sections', searchPlaceholder: 'Search sections',
    fields: [{ key: 'section_name', label: 'Section name', type: 'text', required: true, placeholder: 'Section A' }],
    columns: [['section_name', 'Section']],
  },
  subjects: {
    label: 'Subject', plural: 'Subjects', searchPlaceholder: 'Search subjects or codes',
    fields: [{ key: 'subject_name', label: 'Subject name', type: 'text', required: true, placeholder: 'English' }, { key: 'subject_code', label: 'Subject code', type: 'text', placeholder: 'ENG' }, { key: 'full_marks', label: 'Full marks', type: 'number', min: 0 }, { key: 'pass_marks', label: 'Pass marks', type: 'number', min: 0 }],
    columns: [['subject_name', 'Subject'], ['subject_code', 'Code'], ['full_marks', 'Full marks'], ['pass_marks', 'Pass marks']],
  },
}

const emptyForm = (definition) => definition.fields.reduce((result, field) => ({ ...result, [field.key]: field.key === 'status' ? 'inactive' : '' }), {})
const formValue = (field, value) => field.type === 'date' && value ? String(value).slice(0, 10) : (value ?? '')
const messageFrom = (error, fallback) => error.response?.data?.message || error.message || fallback

function AcademicManager({ type, title }) {
  const definition = definitions[type] || definitions['academic-years']
  const [items, setItems] = useState([])
  const [form, setForm] = useState(() => emptyForm(definition))
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const response = await getAcademicItems(type, search.trim() ? { search: search.trim() } : {})
      setItems(response.data || [])
      setError('')
    } catch (requestError) { setError(messageFrom(requestError, `${definition.plural} could not be loaded.`)) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [type])
  const isAcademicYear = type === 'academic-years'
  const currentTitle = editing ? `Edit ${definition.label}` : `Add ${definition.label}`
  const activeCount = useMemo(() => items.filter((item) => item.status === 'active').length, [items])

  const openCreate = () => { setEditing(null); setFormOpen(true); setForm(emptyForm(definition)); setNotice(''); setError('') }
  const openEdit = (item) => { setEditing(item.id); setFormOpen(true); setForm(definition.fields.reduce((result, field) => ({ ...result, [field.key]: formValue(field, item[field.key]) }), {})); setNotice(''); setError('') }
  const closeForm = () => { setEditing(null); setFormOpen(false); setForm(emptyForm(definition)) }
  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const payload = { ...form }
      if (isAcademicYear && !payload.title.trim()) payload.title = `Academic Session ${payload.year}`
      if (type === 'subjects' && Number(payload.pass_marks) > Number(payload.full_marks)) throw new Error('Pass marks cannot be greater than full marks')
      if (editing) await updateAcademicItem(type, editing, payload)
      else await createAcademicItem(type, payload)
      setNotice(`${definition.label} ${editing ? 'updated' : 'added'} successfully.`); closeForm(); await load()
    } catch (requestError) { setError(messageFrom(requestError, `${definition.label} could not be saved.`)) }
    finally { setSaving(false) }
  }
  const remove = async () => {
    if (!deleting) return
    try { await deleteAcademicItem(type, deleting.id); setNotice(`${definition.label} deleted successfully.`); setDeleting(null); await load() }
    catch (requestError) { setDeleting(null); setError(messageFrom(requestError, `${definition.label} could not be deleted.`)) }
  }

  return <div className="container-fluid p-0 academic-manager">
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
      <div><div className="text-uppercase small fw-semibold text-primary mb-1">Academic setup</div><h1 className="h3 mb-1">{title || definition.plural}</h1><p className="text-secondary mb-0">Keep the records used by admissions, classes, and reports consistent.</p></div>
      <button type="button" className="btn btn-primary d-inline-flex align-items-center gap-2" onClick={openCreate}><FiPlus /> Add {definition.label}</button>
    </div>
    {notice && <div className="alert alert-success d-flex align-items-center gap-2"><FiCheck /> {notice}<button className="btn btn-sm ms-auto" onClick={() => setNotice('')} aria-label="Dismiss"><FiX /></button></div>}
    {error && <ErrorMessage message={error} />}
    <div className="row g-3 mb-4"><div className="col-sm-6 col-xl-3"><div className="academic-stat"><span>Total records</span><strong>{items.length}</strong></div></div>{isAcademicYear && <div className="col-sm-6 col-xl-3"><div className="academic-stat"><span>Active years</span><strong>{activeCount}</strong></div></div>}</div>
    <div className="card border-0 shadow-sm mb-4"><div className="card-body"><form className="row g-2" onSubmit={(event) => { event.preventDefault(); load() }}><div className="col-md"><div className="input-group"><span className="input-group-text bg-white"><FiSearch /></span><input className="form-control" placeholder={definition.searchPlaceholder} value={search} onChange={(event) => setSearch(event.target.value)} /></div></div><div className="col-auto d-flex gap-2"><button className="btn btn-outline-primary d-inline-flex align-items-center gap-2"><FiSearch /> Search</button><button type="button" className="btn btn-light" onClick={() => { setSearch(''); load() }} aria-label="Refresh"><FiRefreshCw /></button></div></form></div></div>
    {loading ? <Loading label={`Loading ${definition.plural.toLowerCase()}...`} /> : <div className="card border-0 shadow-sm overflow-hidden"><div className="table-responsive"><table className="table align-middle mb-0"><thead className="table-light"><tr>{definition.columns.map((column) => <th key={column[0]}>{column[1]}</th>)}<th className="text-end">Actions</th></tr></thead><tbody>{items.length ? items.map((item) => <tr key={item.id}>{definition.columns.map(([key]) => <td key={key}>{key === 'status' ? <span className={`badge ${item[key] === 'active' ? 'text-bg-success' : 'text-bg-secondary'}`}>{item[key] || 'inactive'}</span> : item[key] || <span className="text-secondary">-</span>}</td>)}<td className="text-end"><div className="d-inline-flex gap-1"><button className="btn btn-sm btn-light" onClick={() => openEdit(item)} aria-label={`Edit ${definition.label}`}><FiEdit2 /></button><button className="btn btn-sm btn-light text-danger" onClick={() => setDeleting(item)} aria-label={`Delete ${definition.label}`}><FiTrash2 /></button></div></td></tr>) : <tr><td colSpan={definition.columns.length + 1} className="text-center text-secondary py-5">No records found.</td></tr>}</tbody></table></div></div>}
    <div className={`academic-form-drawer ${formOpen ? 'is-open' : ''}`} aria-hidden={!formOpen}>
      <div className="academic-form-panel"><div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3"><h2 className="h5 mb-0">{currentTitle}</h2><button className="btn btn-light" onClick={closeForm} aria-label="Close"><FiX /></button></div><form onSubmit={submit}><div className="row g-3">{definition.fields.map((field) => <div className={field.type === 'textarea' ? 'col-12' : 'col-md-6'} key={field.key}><label className="form-label" htmlFor={`academic-${field.key}`}>{field.label}{field.required && <span className="text-danger"> *</span>}</label>{field.type === 'textarea' ? <textarea id={`academic-${field.key}`} className="form-control" rows="3" placeholder={field.placeholder} value={form[field.key]} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} /> : field.type === 'select' ? <select id={`academic-${field.key}`} className="form-select" value={form[field.key]} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}>{field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select> : <input id={`academic-${field.key}`} className="form-control" type={field.type} min={field.min} placeholder={field.placeholder} required={field.required} value={form[field.key]} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />}</div>)}</div><div className="d-flex justify-content-end gap-2 mt-4"><button type="button" className="btn btn-light" onClick={closeForm}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Save'}</button></div></form></div>
    </div>
    <ConfirmDialog open={Boolean(deleting)} title={`Delete ${definition.label}?`} message={`This ${definition.label.toLowerCase()} will be removed from the database.`} onConfirm={remove} onCancel={() => setDeleting(null)} />
  </div>
}

export default AcademicManager
