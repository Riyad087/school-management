import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  FiAward, FiBookOpen, FiCalendar, FiCheckSquare, FiChevronDown, FiClipboard,
  FiFileText, FiGrid, FiHome, FiLock, FiSettings, FiUserCheck, FiUsers, FiX,
} from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'

const menu = [
  { label: 'Dashboard', icon: FiGrid, to: '/dashboard' },
  { label: 'Students', icon: FiUsers, roles: ['super_admin', 'admin', 'official', 'teacher', 'student'], children: [
    { label: 'All Students', to: '/students', roles: ['super_admin', 'admin', 'official', 'teacher', 'student'] },
    { label: 'Add Student', to: '/students/add', roles: ['super_admin', 'admin', 'official'] },
    { label: 'Student Search', to: '/students/search', roles: ['super_admin', 'admin', 'official', 'teacher'] },
    { label: 'Promote Students', to: '/students/promote', roles: ['super_admin', 'admin'] },
  ] },
  { label: 'Admissions', icon: FiClipboard, roles: ['super_admin', 'admin', 'official'], children: [
    { label: 'Online Admissions', to: '/admissions' },
    { label: 'Pending Applications', to: '/admissions?status=pending' },
  ] },
  { label: 'Teachers', icon: FiUserCheck, roles: ['super_admin', 'admin', 'official', 'teacher'], children: [
    { label: 'All Teachers', to: '/teachers', roles: ['super_admin', 'admin', 'official', 'teacher'] },
    { label: 'Add Teacher', to: '/teachers/add', roles: ['super_admin', 'admin'] },
    { label: 'Teacher Assignment', to: '/teachers/assignments', roles: ['super_admin', 'admin'] },
  ] },
  { label: 'Academic', icon: FiBookOpen, roles: ['super_admin', 'admin'], children: [
    { label: 'Academic Years', to: '/academic-years' },
    { label: 'Classes', to: '/classes' },
    { label: 'Sections', to: '/sections' },
    { label: 'Subjects', to: '/subjects' },
  ] },
  { label: 'Examination', icon: FiFileText, children: [
    { label: 'Exams', disabled: true }, { label: 'Marks Entry', disabled: true },
    { label: 'Results', disabled: true }, { label: 'Publish Results', disabled: true },
    { label: 'Marksheets', disabled: true },
  ] },
  { label: 'Certificates', icon: FiAward, roles: ['super_admin', 'admin', 'official', 'teacher', 'student'], children: [
    { label: 'Generate Certificate', to: '/certificates/issue', roles: ['super_admin', 'admin', 'official'] },
    { label: 'Certificate List', to: '/certificates', roles: ['super_admin', 'admin', 'official', 'teacher', 'student'] },
    { label: 'Verify Certificate', to: '/verify-certificate' },
  ] },
  { label: 'Attendance', icon: FiCheckSquare, roles: ['super_admin', 'admin', 'teacher', 'student'], to: '/attendance' },
  { label: 'Notices', icon: FiCalendar, roles: ['super_admin', 'admin', 'official', 'teacher', 'student'], to: '/notices' },
  { label: 'Users', icon: FiUsers, roles: ['super_admin'], children: [
    { label: 'All Accounts', to: '/users' },
    { label: 'Create Account', to: '/users/add' },
  ] },
  { label: 'Settings', icon: FiSettings, roles: ['super_admin', 'admin'], children: [
    { label: 'School settings', to: '/settings', roles: ['super_admin', 'admin'] },
    { label: 'Website content', to: '/settings/website', roles: ['super_admin', 'admin'] },
  ] },
]

function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const location = useLocation()
  const { user } = useAuth()
  const visibleMenu = menu.map((item) => ({ ...item, children: item.children?.filter((child) => !child.roles || child.roles.includes(user?.role)) })).filter((item) => (!item.roles || item.roles.includes(user?.role)) && (!item.children || item.children.length))
  const activeGroup = visibleMenu.find((item) =>
    item.children?.some((child) => child.to?.split('?')[0] === location.pathname),
  )?.label
  const [expanded, setExpanded] = useState(activeGroup || '')

  return (
    <>
      <button type="button" className={`sidebar-backdrop ${mobileOpen ? 'show' : ''}`}
        onClick={onCloseMobile} aria-label="Close navigation" />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <span className="brand-mark"><FiHome /></span>
          <span className="brand-copy"><strong>Mosharef</strong><small>Grammar School</small></span>
          <button type="button" className="sidebar-close" onClick={onCloseMobile} aria-label="Close menu"><FiX /></button>
        </div>
        <nav className="sidebar-nav">
          <p className="sidebar-heading">MAIN MENU</p>
          {visibleMenu.map((item) => {
            const Icon = item.icon
            const groupOpen = expanded === item.label && !collapsed
            const groupActive = item.label === activeGroup
            if (item.to) return (
              <NavLink key={item.label} to={item.to} className="sidebar-link" title={item.label} onClick={onCloseMobile}>
                <Icon className="sidebar-icon" /><span>{item.label}</span>
              </NavLink>
            )
            if (!item.children) return (
              <button key={item.label} type="button" className="sidebar-link is-disabled"
                title={`${item.label} - coming soon`} disabled>
                <Icon className="sidebar-icon" /><span>{item.label}</span>
              </button>
            )
            return (
              <div className={`sidebar-group ${groupOpen ? 'open' : ''}`} key={item.label}>
                <button type="button" className={`sidebar-link sidebar-group-toggle ${groupActive ? 'active' : ''}`}
                  onClick={() => setExpanded(groupOpen ? '' : item.label)}
                  title={item.label} aria-expanded={groupOpen}>
                  <Icon className="sidebar-icon" /><span>{item.label}</span><FiChevronDown className="sidebar-chevron" />
                </button>
                <div className="sidebar-submenu">
                  {item.children.map((child) => child.disabled ? (
                    <span className="sidebar-sublink is-disabled" key={child.label}>{child.label}</span>
                  ) : (
                    <NavLink
                      className={({ isActive }) => {
                        const expectedSearch = child.to.includes('?') ? `?${child.to.split('?')[1]}` : ''
                        const active = isActive && (expectedSearch ? location.search === expectedSearch : !location.search)
                        return `sidebar-sublink ${active ? 'active' : ''}`
                      }}
                      end
                      key={child.label}
                      to={child.to}
                      onClick={onCloseMobile}
                    >
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )
          })}
        </nav>
        <div className="secure-card">
          <FiLock /><span><strong>Secure portal</strong><small>Your school data is protected</small></span>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
