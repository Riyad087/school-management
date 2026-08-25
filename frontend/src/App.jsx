import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/common/ProtectedRoute'
import Login from './pages/auth/Login'
import Dashboard from './pages/dashboard/Dashboard'
import StudentList from './pages/students/StudentList'
import AddStudent from './pages/students/AddStudent'
import EditStudent from './pages/students/EditStudent'
import StudentSearch from './pages/students/StudentSearch'
import StudentDetails from './pages/students/StudentDetails'
import PromoteStudents from './pages/students/PromoteStudents'
import TeacherList from './pages/teachers/TeacherList'
import TeacherForm from './pages/teachers/TeacherForm'
import TeacherDetails from './pages/teachers/TeacherDetails'
import TeacherAssignment from './pages/teachers/TeacherAssignment'
import AcademicManager from './pages/academic/AcademicManager'
import AdmissionList from './pages/admissions/AdmissionList'
import AdmissionDetails from './pages/admissions/AdmissionDetails'
import OnlineAdmission from './pages/public/OnlineAdmission'
import Home from './pages/public/Home'
import CertificateList from './pages/certificates/CertificateList'
import IssueCertificate from './pages/certificates/IssueCertificate'
import CertificateDetails from './pages/certificates/CertificateDetails'
import VerifyCertificate from './pages/certificates/VerifyCertificate'
import Attendance from './pages/attendance/Attendance'
import UserList from './pages/users/UserList'
import UserForm from './pages/users/UserForm'
import NoticeList from './pages/notices/NoticeList'
import Settings from './pages/settings/Settings'
import WebsiteEditor from './pages/settings/WebsiteEditor'

const roles = {
  management: ['super_admin', 'admin', 'official'],
  staff: ['super_admin', 'admin', 'official', 'teacher'],
  certificateReaders: ['super_admin', 'admin', 'official', 'teacher', 'student'],
  all: ['super_admin', 'admin', 'official', 'teacher', 'student'],
}

function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<Login />} /><Route path="/online-admission" element={<OnlineAdmission />} /><Route path="/verify-certificate" element={<VerifyCertificate />} /><Route path="/" element={<Home />} />
    <Route element={<ProtectedRoute />}><Route element={<MainLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route element={<ProtectedRoute allowedRoles={roles.all} />}><Route path="/students" element={<StudentList />} /><Route path="/students/:id" element={<StudentDetails />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={roles.management} />}><Route path="/students/add" element={<AddStudent />} /><Route path="/students/edit/:id" element={<EditStudent />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={roles.staff} />}><Route path="/students/search" element={<StudentSearch />} /><Route path="/teachers" element={<TeacherList />} /><Route path="/teachers/:id" element={<TeacherDetails />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin']} />}><Route path="/students/promote" element={<PromoteStudents />} /><Route path="/academic-years" element={<AcademicManager type="academic-years" title="Academic Years" />} /><Route path="/classes" element={<AcademicManager type="classes" title="Classes" />} /><Route path="/sections" element={<AcademicManager type="sections" title="Sections" />} /><Route path="/subjects" element={<AcademicManager type="subjects" title="Subjects" />} /><Route path="/teachers/add" element={<TeacherForm />} /><Route path="/teachers/edit/:id" element={<TeacherForm />} /><Route path="/teachers/assignments" element={<TeacherAssignment />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={roles.management} />}><Route path="/admissions" element={<AdmissionList />} /><Route path="/admissions/:id" element={<AdmissionDetails />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={roles.certificateReaders} />}><Route path="/certificates" element={<CertificateList />} /><Route path="/certificates/:id" element={<CertificateDetails />} /></Route><Route element={<ProtectedRoute allowedRoles={roles.management} />}><Route path="/certificates/issue" element={<IssueCertificate />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'teacher', 'student']} />}><Route path="/attendance" element={<Attendance />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={roles.all} />}><Route path="/notices" element={<NoticeList />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin']} />}><Route path="/settings" element={<Settings />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin', 'admin']} />}><Route path="/settings/website" element={<WebsiteEditor />} /></Route>
      <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}><Route path="/users" element={<UserList />} /><Route path="/users/add" element={<UserForm />} /></Route>
    </Route></Route><Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider></BrowserRouter>
}
export default App
