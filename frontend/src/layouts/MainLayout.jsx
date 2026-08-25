import { useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'

const pageNames = {
  '/dashboard': 'Dashboard',
  '/students': 'All Students',
  '/students/add': 'Add Student',
  '/students/search': 'Student Search',
  '/students/promote': 'Promote Students',
  '/admissions': 'Admissions',
  '/teachers': 'All Teachers',
  '/teachers/add': 'Add Teacher',
  '/teachers/assignments': 'Teacher Assignment',
  '/academic-years': 'Academic Years',
  '/classes': 'Classes',
  '/sections': 'Sections',
  '/subjects': 'Subjects',
  '/certificates': 'Certificate List',
  '/certificates/issue': 'Generate Certificate',
  '/verify-certificate': 'Verify Certificate',
  '/attendance': 'Attendance',
  '/notices': 'Notices',
  '/settings': 'Settings',
  '/users': 'User Accounts',
  '/users/add': 'Create User Account',
}

function getPageTitle(pathname) {
  if (pageNames[pathname]) return pageNames[pathname]
  if (/^\/students\/edit\//.test(pathname)) return 'Edit Student'
  if (/^\/students\//.test(pathname)) return 'Student Profile'
  if (/^\/teachers\/edit\//.test(pathname)) return 'Edit Teacher'
  if (/^\/teachers\//.test(pathname)) return 'Teacher Profile'
  if (/^\/admissions\//.test(pathname)) return 'Admission Details'
  if (/^\/certificates\//.test(pathname)) return 'Certificate Details'
  return 'School Management System'
}

function MainLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('school_sidebar_collapsed') === 'true',
  )
  const pageTitle = useMemo(() => getPageTitle(location.pathname), [location.pathname])

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      localStorage.setItem('school_sidebar_collapsed', String(!current))
      return !current
    })
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="app-content">
        <Navbar
          title={pageTitle}
          onOpenMobile={() => setMobileOpen(true)}
          onToggleSidebar={toggleCollapsed}
        />
        <main className="main-area"><Outlet /></main>
        <footer className="app-footer">
          <span>&copy; {new Date().getFullYear()} Mosharef Grammar School</span>
          <span>School Management System</span>
        </footer>
      </div>
    </div>
  )
}

export default MainLayout
