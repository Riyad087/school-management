import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiCalendar, FiCheck, FiRefreshCw, FiSearch, FiUsers } from 'react-icons/fi'
import Loading from '../../components/common/Loading'
import ErrorMessage from '../../components/common/ErrorMessage'
import { useAuth } from '../../context/AuthContext'
import {
  getAttendanceHistory,
  getAttendanceOptions,
  getAttendanceRoster,
  getAttendanceSummary,
  saveAttendance,
} from '../../services/attendanceService'

const localDate = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

const blankFilters = {
  academic_year_id: '',
  class_id: '',
  section_id: '',
  date: localDate(),
}
const statuses = ['Present', 'Absent', 'Late']

function Attendance() {
  const { user } = useAuth()
  const canMark = ['super_admin', 'admin', 'teacher'].includes(user?.role)
  const [tab, setTab] = useState(canMark ? 'mark' : 'history')
  const [options, setOptions] = useState({ years: [], classes: [], sections: [] })
  const [filters, setFilters] = useState(blankFilters)
  const [roster, setRoster] = useState([])
  const [history, setHistory] = useState([])
  const [summary, setSummary] = useState({ total: 0, counts: {} })
  const [historyFilters, setHistoryFilters] = useState({
    from_date: '', to_date: '', class_id: '', section_id: '', status: '', search: '', page: 1,
  })
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    getAttendanceOptions()
      .then((result) => {
        const data = result.data || {}
        setOptions(data)
        const active = (data.years || []).find((year) => year.status === 'active') || data.years?.[0]
        if (active) setFilters((current) => ({ ...current, academic_year_id: String(active.id) }))
      })
      .catch((requestError) => setError(requestError.response?.data?.message || 'Attendance options could not be loaded.'))
      .finally(() => setLoading(false))
  }, [])

  const loadRoster = useCallback(async () => {
    if (!canMark || !filters.academic_year_id || !filters.class_id || !filters.section_id || !filters.date) {
      setRoster([])
      return
    }
    setLoading(true)
    try {
      const result = await getAttendanceRoster(filters)
      setRoster(result.data || [])
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'The class roster could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [canMark, filters])

  useEffect(() => {
    if (canMark && tab === 'mark' && options.classes.length) loadRoster()
  }, [canMark, loadRoster, options.classes.length, tab])

  const loadHistory = useCallback(async () => {
    setLoading(true)
    try {
      const [historyResult, summaryResult] = await Promise.all([
        getAttendanceHistory({ ...historyFilters, limit: 15 }),
        getAttendanceSummary(historyFilters),
      ])
      setHistory(historyResult.data || [])
      setPagination(historyResult.pagination || { page: 1, totalPages: 1, total: 0 })
      setSummary(summaryResult.data || { total: 0, counts: {} })
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Attendance history could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [historyFilters])

  useEffect(() => {
    if (tab === 'history') loadHistory()
  }, [loadHistory, tab])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
  const updateHistory = (key, value) => setHistoryFilters((current) => ({ ...current, [key]: value, page: 1 }))
  const markAll = (status) => setRoster((current) => current.map((student) => ({ ...student, attendance_status: status })))

  const save = async () => {
    if (!canMark) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await saveAttendance({
        ...filters,
        attendance_date: filters.date,
        records: roster.map((student) => ({
          student_id: student.student_id,
          status: student.attendance_status || 'Present',
        })),
      })
      setNotice('Attendance saved successfully.')
      await loadRoster()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Attendance could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const counts = useMemo(() => roster.reduce((result, student) => {
    const status = student.attendance_status || 'Present'
    result[status] = (result[status] || 0) + 1
    return result
  }, {}), [roster])

  const select = (key, label, values, text) => (
    <div className="col-md-3">
      <label className="form-label">{label}</label>
      <select className="form-select" value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)}>
        <option value="">Select {label.toLowerCase()}</option>
        {values.map((item) => <option value={item.id} key={item.id}>{text(item)}</option>)}
      </select>
    </div>
  )

  const historySelect = (key, label, values, text) => (
    <div className="col-md-3">
      <label className="form-label">{label}</label>
      <select className="form-select" value={historyFilters[key]} onChange={(event) => updateHistory(key, event.target.value)}>
        <option value="">All {label.toLowerCase()}s</option>
        {values.map((item) => <option value={item.id} key={item.id}>{text(item)}</option>)}
      </select>
    </div>
  )

  return (
    <div className="container-fluid p-0 attendance-page">
      <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
        <div>
          <h2 className="h4 mb-1">Attendance</h2>
          <p className="small text-secondary mb-0">
            {canMark ? 'Mark daily attendance by class and review attendance history.' : 'Review your attendance history and summary.'}
          </p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => tab === 'mark' ? loadRoster() : loadHistory()} disabled={loading}>
          <FiRefreshCw className="me-1" /> Refresh
        </button>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <ErrorMessage message={error} />}

      <div className="btn-group mb-3" role="tablist">
        {canMark && (
          <button className={`btn ${tab === 'mark' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setTab('mark')}>
            <FiCheck className="me-1" /> Mark attendance
          </button>
        )}
        <button className={`btn ${tab === 'history' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setTab('history')}>
          <FiCalendar className="me-1" /> History
        </button>
      </div>

      {tab === 'mark' && canMark ? (
        <>
          <section className="card border-0 shadow-sm mb-3">
            <div className="card-body row g-3 align-items-end">
              {select('academic_year_id', 'Academic year', options.years || [], (item) => item.title || item.year)}
              {select('class_id', 'Class', options.classes || [], (item) => item.class_name)}
              {select('section_id', 'Section', options.sections || [], (item) => item.section_name)}
              <div className="col-md-3">
                <label className="form-label">Attendance date</label>
                <input type="date" className="form-control" value={filters.date} onChange={(event) => updateFilter('date', event.target.value)} />
              </div>
            </div>
          </section>

          {roster.length > 0 && (
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div className="d-flex gap-2 small">
                <span className="badge text-bg-success">Present {counts.Present || 0}</span>
                <span className="badge text-bg-danger">Absent {counts.Absent || 0}</span>
                <span className="badge text-bg-warning">Late {counts.Late || 0}</span>
              </div>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-success" onClick={() => markAll('Present')}>Mark all present</button>
                <button className="btn btn-outline-danger" onClick={() => markAll('Absent')}>Mark all absent</button>
              </div>
            </div>
          )}

          {loading ? <Loading label="Loading class roster..." /> : (
            <section className="card border-0 shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr><th>Roll</th><th>Student</th><th>Admission No.</th><th className="text-end">Attendance status</th></tr>
                  </thead>
                  <tbody>
                    {roster.map((student) => (
                      <tr key={student.student_id}>
                        <td>{student.roll_no || '-'}</td>
                        <td className="fw-semibold">{student.first_name} {student.last_name}</td>
                        <td>{student.admission_no}</td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm" role="group">
                            {statuses.map((status) => (
                              <button
                                key={status}
                                type="button"
                                className={`btn ${student.attendance_status === status
                                  ? (status === 'Present' ? 'btn-success' : status === 'Absent' ? 'btn-danger' : 'btn-warning')
                                  : 'btn-outline-secondary'}`}
                                onClick={() => setRoster((current) => current.map((item) => (
                                  item.student_id === student.student_id ? { ...item, attendance_status: status } : item
                                )))}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!roster.length && (
                      <tr>
                        <td colSpan="4" className="text-center text-secondary py-5">
                          <FiUsers className="fs-3 d-block mx-auto mb-2" />
                          Choose an academic year, class, section, and date to load students.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {roster.length > 0 && (
                <div className="card-footer bg-white d-flex justify-content-end">
                  <button className="btn btn-primary" onClick={save} disabled={saving}>
                    {saving ? 'Saving attendance...' : 'Save attendance'}
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      ) : (
        <>
          <section className="card border-0 shadow-sm mb-3">
            <div className="card-body row g-3">
              {historySelect('class_id', 'Class', options.classes || [], (item) => item.class_name)}
              {historySelect('section_id', 'Section', options.sections || [], (item) => item.section_name)}
              <div className="col-md-3">
                <label className="form-label">From date</label>
                <input type="date" className="form-control" value={historyFilters.from_date} onChange={(event) => updateHistory('from_date', event.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label">To date</label>
                <input type="date" className="form-control" value={historyFilters.to_date} onChange={(event) => updateHistory('to_date', event.target.value)} />
              </div>
              {user?.role !== 'student' && (
                <div className="col-md-6">
                  <label className="form-label">Search student</label>
                  <div className="input-group">
                    <input className="form-control" value={historyFilters.search} onChange={(event) => updateHistory('search', event.target.value)} placeholder="Name or admission number" />
                    <button className="btn btn-outline-primary" onClick={loadHistory} aria-label="Search attendance"><FiSearch /></button>
                  </div>
                </div>
              )}
              <div className="col-md-3">
                <label className="form-label">Status</label>
                <select className="form-select" value={historyFilters.status} onChange={(event) => updateHistory('status', event.target.value)}>
                  <option value="">All statuses</option>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            </div>
          </section>

          <div className="row g-3 mb-3">
            <div className="col-md-3"><div className="card border-0 shadow-sm p-3"><small className="text-secondary">Total marked</small><strong className="fs-4">{summary.total || 0}</strong></div></div>
            {statuses.map((status) => (
              <div className="col-md-3" key={status}><div className="card border-0 shadow-sm p-3"><small className="text-secondary">{status}</small><strong className="fs-4">{summary.counts?.[status] || 0}</strong></div></div>
            ))}
          </div>

          {loading ? <Loading label="Loading attendance history..." /> : (
            <section className="card border-0 shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light"><tr><th>Date</th><th>Student</th><th>Class</th><th>Section</th><th>Status</th></tr></thead>
                  <tbody>
                    {history.map((row) => (
                      <tr key={row.id}>
                        <td>{row.attendance_date}</td>
                        <td>{row.first_name} {row.last_name}<small className="text-secondary d-block">{row.admission_no}</small></td>
                        <td>{row.class_name || '-'}</td>
                        <td>{row.section_name || '-'}</td>
                        <td><span className={`badge ${row.status === 'Present' ? 'text-bg-success' : row.status === 'Absent' ? 'text-bg-danger' : 'text-bg-warning'}`}>{row.status}</span></td>
                      </tr>
                    ))}
                    {!history.length && <tr><td colSpan="5" className="text-center text-secondary py-5">No attendance records found.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="card-footer bg-white d-flex justify-content-between align-items-center small text-secondary">
                <span>{pagination.total || 0} records</span>
                <div className="btn-group">
                  <button className="btn btn-sm btn-outline-secondary" disabled={pagination.page <= 1} onClick={() => setHistoryFilters((current) => ({ ...current, page: current.page - 1 }))}>Previous</button>
                  <span className="btn btn-sm btn-outline-secondary disabled">Page {pagination.page || 1} of {pagination.totalPages || 1}</span>
                  <button className="btn btn-sm btn-outline-secondary" disabled={pagination.page >= pagination.totalPages} onClick={() => setHistoryFilters((current) => ({ ...current, page: current.page + 1 }))}>Next</button>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

export default Attendance
