import { useEffect, useRef, useState } from 'react'
import { FiBell, FiChevronDown, FiLock, FiLogOut, FiMenu, FiSidebar, FiUser } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const readableRole = (role = '') => role
  .split('_')
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(' ')

function Navbar({ title, onOpenMobile, onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    const closeDropdown = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', closeDropdown)
    return () => document.removeEventListener('mousedown', closeDropdown)
  }, [])

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initials = user?.name?.split(' ').slice(0, 2)
    .map((part) => part[0]).join('').toUpperCase() || 'SA'

  return (
    <header className="top-navbar">
      <div className="navbar-title">
        <button type="button" className="nav-icon-button mobile-menu-button" onClick={onOpenMobile} aria-label="Open menu"><FiMenu /></button>
        <button type="button" className="nav-icon-button desktop-collapse-button" onClick={onToggleSidebar} aria-label="Collapse sidebar"><FiSidebar /></button>
        <div><p>Administration <span>/</span> {title}</p><h1>{title}</h1></div>
      </div>
      <div className="navbar-actions">
        <button type="button" className="nav-icon-button notification-button" aria-label="Notifications">
          <FiBell /><span className="notification-dot" />
        </button>
        <div className="profile-menu" ref={dropdownRef}>
          <button type="button" className="profile-trigger" onClick={() => setProfileOpen((current) => !current)} aria-expanded={profileOpen}>
            <span className="profile-avatar">{initials}</span>
            <span className="profile-copy"><strong>{user?.name || 'Super Admin'}</strong><small>{readableRole(user?.role || 'super_admin')}</small></span>
            <FiChevronDown className={profileOpen ? 'rotate' : ''} />
          </button>
          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header"><strong>{user?.name || 'Super Admin'}</strong><small>{user?.email || 'School administrator'}</small></div>
              <button type="button" disabled><FiUser /> Profile <small>Coming soon</small></button>
              <button type="button" disabled><FiLock /> Change Password <small>Coming soon</small></button>
              <hr />
              <button type="button" className="logout-menu-item" onClick={signOut}><FiLogOut /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
