import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBarChart2, FiBookOpen, FiCalendar, FiCheckCircle, FiClipboard, FiFileText, FiLayers, FiRefreshCw, FiUserCheck, FiUsers } from 'react-icons/fi'
import { getDashboardSummary } from '../../services/dashboardService'
import { useAuth } from '../../context/AuthContext'
import ErrorMessage from '../../components/common/ErrorMessage'
import Loading from '../../components/common/Loading'

const statCards = [
  ['students', 'Total students', FiUsers, 'blue', '/students'], ['teachers', 'Total teachers', FiUserCheck, 'green', '/teachers'],
  ['classes', 'Total classes', FiBookOpen, 'purple', '/classes'], ['sections', 'Total sections', FiLayers, 'orange', '/sections'],
  ['subjects', 'Total subjects', FiBookOpen, 'cyan', '/subjects'], ['pendingAdmissions', 'Pending admissions', FiClipboard, 'yellow', '/admissions?status=pending'],
  ['publishedResults', 'Published results', FiFileText, 'indigo', '/dashboard'],
]
const roleStats = {
  super_admin: statCards,
  admin: statCards,
  official: statCards.filter(([key]) => ['students', 'pendingAdmissions'].includes(key)),
  teacher: statCards.filter(([key]) => ['students', 'teachers'].includes(key)),
  student: statCards.filter(([key]) => key === 'students'),
}
const formatDate = (value) => value ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`)) : '-'
const statusClass = (status) => status === 'approved' ? 'text-bg-success' : status === 'rejected' ? 'text-bg-danger' : 'text-bg-warning'

function Dashboard() {
  const [summary, setSummary] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const { user } = useAuth()
  const userName = user?.name || 'Administrator'
  const load = async () => { setLoading(true); setError(''); try { const response = await getDashboardSummary(); setSummary(response.data || null) } catch (requestError) { setError(requestError.response?.data?.message || 'Dashboard data could not be loaded.') } finally { setLoading(false) } }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [])
  const attendance = summary?.attendance || { counts: { Present: 0, Absent: 0, Late: 0 }, total: 0, presentRate: 0 }
  const totalAttendance = useMemo(() => Object.values(attendance.counts || {}).reduce((sum, value) => sum + Number(value || 0), 0), [attendance.counts])
  if (loading) return <Loading label="Loading dashboard..." />
  const visibleStats = roleStats[user?.role] || roleStats.student
  const canManage = ['super_admin', 'admin'].includes(user?.role)
  const canReviewAdmissions = ['super_admin', 'admin', 'official'].includes(user?.role)
  const canIssueCertificates = ['super_admin', 'admin', 'official'].includes(user?.role)
  const quickActions = [
    canManage || user?.role === 'official' ? { to: '/students/add', icon: FiUsers, label: 'Add student' } : null,
    canManage ? { to: '/teachers/add', icon: FiUserCheck, label: 'Add teacher' } : null,
    canReviewAdmissions ? { to: '/admissions', icon: FiClipboard, label: 'Review admissions' } : null,
    canIssueCertificates ? { to: '/certificates/issue', icon: FiFileText, label: 'Issue certificate' } : null,
    canManage ? { to: '/academic-years', icon: FiCalendar, label: 'Manage academic year' } : null,
  ].filter(Boolean)
  return <div className="dashboard-page"><section className="welcome-panel"><div><span className="welcome-kicker">SCHOOL ADMINISTRATION</span><h2>Welcome back, {userName}</h2><p>{user?.role === 'student' ? 'Review your school records and attendance.' : user?.role === 'teacher' ? 'Review your assigned students and daily attendance.' : 'Here is what is happening across your school today.'}</p></div><div className="academic-session"><small>Academic session</small><strong>{summary?.academicYear?.title || summary?.academicYear?.year || 'Not configured'}</strong>{summary?.academicYear?.start_date && <span>{formatDate(summary.academicYear.start_date)} - {formatDate(summary.academicYear.end_date)}</span>}</div></section>{error && <ErrorMessage message={error} />}<section className="dashboard-toolbar"><div><strong>School overview</strong><small>Live totals from your database</small></div><button type="button" className="btn btn-light btn-sm" onClick={load} disabled={loading}><FiRefreshCw className={loading ? 'spin' : ''} /> Refresh</button></section><section className="dashboard-cards" aria-label="School summary">{visibleStats.map(([key, title, Icon, tone, to]) => <Link className="summary-card" to={to} key={key}><span className={`summary-icon ${tone}`}><Icon /></span><div><p>{title}</p><h3>{summary?.stats?.[key] ?? 0}</h3><small>Open details <FiArrowRight /></small></div></Link>)}<Link className="summary-card attendance-summary" to="/attendance"><span className="summary-icon teal"><FiCheckCircle /></span><div><p>{user?.role === 'student' ? 'My attendance' : "Today's attendance"}</p><h3>{attendance.presentRate}%</h3><small>{totalAttendance ? `${attendance.counts.Present} present, ${attendance.counts.Absent} absent` : 'No records submitted yet'} <FiArrowRight /></small></div></Link></section><section className="dashboard-panels"><article className="dashboard-panel analytics-panel"><div className="panel-heading"><div><h2>{user?.role === 'student' ? 'My attendance' : "Today's attendance"}</h2><p>{attendance.total ? `${attendance.total} records submitted` : 'No attendance records submitted today'}</p></div><Link to="/attendance" className="panel-link">Open attendance <FiArrowRight /></Link></div>{attendance.total ? <div className="attendance-overview"><div className="attendance-ring" style={{ '--attendance-rate': `${attendance.presentRate}%` }}><strong>{attendance.presentRate}%</strong><small>present</small></div><div className="attendance-legend"><div><span className="legend-dot present" /><strong>{attendance.counts.Present}</strong><small>Present</small></div><div><span className="legend-dot late" /><strong>{attendance.counts.Late}</strong><small>Late</small></div><div><span className="legend-dot absent" /><strong>{attendance.counts.Absent}</strong><small>Absent</small></div></div></div> : <div className="dashboard-empty-state"><span><FiBarChart2 /></span><strong>No attendance data yet</strong><p>{canManage || user?.role === 'teacher' ? "Mark today's attendance to see the overview here." : 'Attendance records will appear here once they are submitted.'}</p><Link to="/attendance" className="btn btn-outline-primary btn-sm">{canManage || user?.role === 'teacher' ? 'Mark attendance' : 'View attendance'}</Link></div>}</article>{quickActions.length > 0 && <article className="dashboard-panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Common school tasks</p></div></div><div className="quick-actions">{quickActions.map(({ to, icon: Icon, label }) => <Link to={to} key={to}><Icon /><span>{label}</span><FiArrowRight /></Link>)}</div></article>}</section><section className="dashboard-lower">{canReviewAdmissions && <article className="dashboard-panel"><div className="panel-heading"><div><h2>Recent admissions</h2><p>Latest applications submitted</p></div><Link to="/admissions" className="panel-link">View all <FiArrowRight /></Link></div>{summary?.recentAdmissions?.length ? <div className="dashboard-list">{summary.recentAdmissions.map((item) => <Link to={`/admissions/${item.id}`} key={item.id}><span className="list-avatar">{item.student_name?.charAt(0)?.toUpperCase() || 'A'}</span><span><strong>{item.student_name}</strong><small>{item.application_no} - {formatDate(String(item.created_at).slice(0, 10))}</small></span><span className={`badge ${statusClass(item.status)}`}>{item.status}</span></Link>)}</div> : <div className="dashboard-empty-inline">No admissions have been submitted.</div>}</article>}<article className="dashboard-panel"><div className="panel-heading"><div><h2>Recent certificates</h2><p>Latest certificates issued</p></div><Link to="/certificates" className="panel-link">View all <FiArrowRight /></Link></div>{summary?.recentCertificates?.length ? <div className="dashboard-list">{summary.recentCertificates.map((item) => <Link to={`/certificates/${item.id}`} key={item.id}><span className="list-avatar certificate">{item.certificate_type?.charAt(0)?.toUpperCase() || 'C'}</span><span><strong>{item.student_name}</strong><small>{item.certificate_number} - {formatDate(item.issue_date)}</small></span><FiArrowRight /></Link>)}</div> : <div className="dashboard-empty-inline">No certificates have been issued.</div>}</article></section></div>
}
export default Dashboard
