import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiAlertCircle, FiEye, FiEyeOff, FiHome, FiLock, FiLogIn, FiMail } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'

function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (event) => {
    event.preventDefault()
    if (!form.email || !form.password) { setError('Enter both your email address and password.'); return }
    setError(''); setLoading(true)
    try {
      await login(form)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to sign in. Please try again.')
    } finally { setLoading(false) }
  }

  return <div className="login-page"><section className="login-aside"><div className="login-brand"><i><FiHome /></i><span><strong>Mosharef</strong>Grammar School</span></div><div className="login-message"><p>SCHOOL ADMINISTRATION PORTAL</p><h1>Empowering every school day.</h1><span>A secure, simple workspace for your school administration.</span></div><small>© {new Date().getFullYear()} Mosharef Grammar School</small></section><main className="login-main"><form className="login-form" onSubmit={submit}><div className="d-lg-none login-mobile-brand"><FiHome /> Mosharef Grammar School</div><p className="login-kicker">WELCOME BACK</p><h2>Sign in to your account</h2><p className="login-copy">Use your school account to continue to the administration portal.</p>{error && <div className="login-error"><FiAlertCircle />{error}</div>}<label>Email address<div className="login-input"><FiMail /><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@school.edu" autoComplete="email" /></div></label><label>Password<div className="login-input"><FiLock /><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" autoComplete="current-password" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Show or hide password">{showPassword ? <FiEyeOff /> : <FiEye />}</button></div></label><div className="login-options"><label><input type="checkbox" /> Remember me</label><button type="button">Forgot password?</button></div><button className="login-submit" disabled={loading}>{loading ? 'Signing in...' : <><FiLogIn /> Sign in securely</>}</button><Link to="/" className="back-home">Back to school website</Link></form></main></div>
}
export default Login
