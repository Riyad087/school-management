import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/dashboard/Dashboard'
import Login from './pages/auth/Login'
import ProtectedRoute from './components/common/ProtectedRoute'
import StudentList from './pages/students/StudentList'
import StudentForm from './pages/students/StudentForm'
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

function App() {
  return <BrowserRouter><AuthProvider><Routes><Route path="/login" element={<Login />} /><Route path="/online-admission" element={<OnlineAdmission />} /><Route element={<ProtectedRoute />}><Route element={<MainLayout />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/students" element={<StudentList />} /><Route path="/students/add" element={<StudentForm />} /><Route path="/students/edit/:id" element={<StudentForm />} /><Route path="/students/:id" element={<StudentDetails />} /><Route path="/students/search" element={<StudentList advancedSearch />} /><Route path="/students/promote" element={<PromoteStudents />} /><Route path="/teachers" element={<TeacherList />} /><Route path="/teachers/add" element={<TeacherForm />} /><Route path="/teachers/edit/:id" element={<TeacherForm />} /><Route path="/teachers/:id" element={<TeacherDetails />} /><Route path="/teachers/assignments" element={<TeacherAssignment />} /><Route path="/academic-years" element={<AcademicManager type="academic-years" title="Academic Years" />} /><Route path="/classes" element={<AcademicManager type="classes" title="Classes" />} /><Route path="/sections" element={<AcademicManager type="sections" title="Sections" />} /><Route path="/subjects" element={<AcademicManager type="subjects" title="Subjects" />} /><Route path="/admissions" element={<AdmissionList />} /><Route path="/admissions/:id" element={<AdmissionDetails />} /></Route></Route><Route path="/" element={<Navigate to="/dashboard" replace />} /><Route path="*" element={<Navigate to="/dashboard" replace />} /></Routes></AuthProvider></BrowserRouter>
}
export default App
