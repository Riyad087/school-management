import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'
function MainLayout() { const [open, setOpen] = useState(false); const title = useLocation().pathname === '/dashboard' ? 'Dashboard' : 'School Management System'; return <div className="app-shell"><Sidebar open={open} close={() => setOpen(false)} /><div className="app-content"><Navbar title={title} openMenu={() => setOpen(true)} /><main className="main-area"><Outlet /></main><footer>© {new Date().getFullYear()} Mosharef Grammar School <span>School Management System</span></footer></div></div> }
export default MainLayout
