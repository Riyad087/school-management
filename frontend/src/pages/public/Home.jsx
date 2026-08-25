import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiCalendar, FiFileText, FiGlobe, FiHeart, FiHome, FiImage, FiLogIn, FiMapPin, FiMenu, FiPhone, FiPlay, FiUserPlus, FiUsers, FiX } from 'react-icons/fi'
import { getPublicHomepage, getPublicNotices } from '../../services/publicService'
import heroImage from '../../assets/hero.png'
import '../../home.css'

const apiOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')
const mediaUrl = (value, version = '') => {
  if (!value) return ''
  const url = value.startsWith('http') ? value : `${apiOrigin}${value}`
  return version ? `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}` : url
}
const icons = { award: FiFileText, calendar: FiCalendar, 'user-plus': FiUserPlus, file: FiFileText, book: FiBookOpen, heart: FiHeart, users: FiUsers, globe: FiGlobe }

function ContentLink({ to, children, className = '' }) {
  if (!to || to === '#') return <span className={className}>{children}</span>
  if (/^https?:\/\//i.test(to)) return <a className={className} href={to} target="_blank" rel="noreferrer">{children}</a>
  if (to.startsWith('#')) return <a className={className} href={to}>{children}</a>
  return <Link className={className} to={to}>{children}</Link>
}

function Home() {
  const [content, setContent] = useState(null)
  const [notices, setNotices] = useState([])
  const [mobileOpen, setMobileOpen] = useState(false)
  useEffect(() => {
    let active = true
    Promise.all([getPublicHomepage(), getPublicNotices()]).then(([homepage, noticeResponse]) => {
      if (!active) return
      setContent(homepage.data)
      setNotices(noticeResponse.data || [])
    }).catch(() => { if (active) setContent(null) })
    return () => { active = false }
  }, [])

  const school = content?.school || { school_name: 'Mosharef Grammar School', address: '', phone: '', email: '' }
  const homepage = content?.homepage || {}
  const version = homepage.updated_at || school.updated_at || ''
  const services = homepage.quick_services || []
  const features = homepage.feature_cards || []
  const staff = homepage.staff || []
  const historyImage = mediaUrl(homepage.history_image || homepage.hero_image, version) || heroImage
  const IconFor = ({ name, fallback = FiBookOpen }) => { const Icon = icons[name] || fallback; return <Icon /> }

  return <main className="school-home">
    <div className="home-topbar"><div className="home-container home-topbar-inner"><span>{school.email || 'info@school.edu'}</span><span>{school.phone || 'Contact the school office'}</span><span className="home-social"><b>f</b><b>t</b><b>▶</b></span></div></div>
    <header className="home-header"><div className="home-container home-brand-row"><Link to="/" className="home-brand"><span className="home-logo">{school.logo ? <img src={mediaUrl(school.logo, school.updated_at)} alt="" /> : <FiHome />}</span><span><strong>{school.school_name}</strong><small><FiMapPin /> {school.address || 'A welcoming learning community'}</small></span></Link><button className="home-menu-button" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle menu">{mobileOpen ? <FiX /> : <FiMenu />}</button></div></header>
    <nav className={`home-nav ${mobileOpen ? 'is-open' : ''}`}><div className="home-container home-nav-inner"><Link to="/" onClick={() => setMobileOpen(false)}>HOME</Link><a href="#history" onClick={() => setMobileOpen(false)}>ABOUT US</a><a href="#management" onClick={() => setMobileOpen(false)}>MANAGEMENT</a><a href="#services" onClick={() => setMobileOpen(false)}>STUDENT INFO</a><Link to="/online-admission" onClick={() => setMobileOpen(false)}>ADMISSION</Link><Link to="/login" onClick={() => setMobileOpen(false)}>ONLINE PAYMENT</Link><Link className="home-login-link" to="/login" onClick={() => setMobileOpen(false)}><FiLogIn /> Login</Link></div></nav>

    <div className="home-container home-notice-strip"><strong>{homepage.notice_label || 'Notice'}</strong><span>{homepage.announcement_text || 'Welcome to our school. Online admission is available during the published admission period.'}</span><ContentLink to="/notices">View all <FiArrowRight /></ContentLink></div>
    <div className="home-container home-reference-layout">
      <section className="home-history" id="history"><div className="home-history-image"><img src={historyImage} alt="School building" /></div><div className="home-history-copy"><h1>{homepage.history_title || 'Organization History'}</h1><p>{homepage.history_text || 'Mosharef Grammar School is the fulfillment of a lifelong vision to establish an institution where excellence in education inspires excellence in life.'} <ContentLink to={homepage.history_read_more_url || '#history'} className="home-read-more">{homepage.history_read_more_label || 'read more'}</ContentLink></p></div></section>
      <section className="home-reference-grid" id="management">
        <article className="home-reference-card"><h2>{homepage.chairman_name || 'Shawkat Hossain'} <span>({homepage.chairman_title || 'Chairman'})</span></h2><div className="home-reference-body"><div className="home-reference-photo">{homepage.chairman_photo ? <img src={mediaUrl(homepage.chairman_photo, version)} alt={homepage.chairman_name || 'Chairman'} /> : <FiUsers />}</div><p>{homepage.chairman_message || 'Education is the foundation upon which bright futures are built. We are committed to nurturing young minds through academic excellence, strong character, creativity, and lifelong learning.'}</p></div><a href="#management" className="home-read-more">read more</a></article>
        <article className="home-reference-card"><h2>{homepage.principal_name || 'Head Teacher'} <span>({homepage.principal_title || 'Head Teacher'})</span></h2><div className="home-reference-body"><div className="home-reference-photo">{homepage.principal_photo ? <img src={mediaUrl(homepage.principal_photo, version)} alt={homepage.principal_name || 'Head Teacher'} /> : <FiUsers />}</div><p>{homepage.principal_message || 'We believe education is a shared journey. Thank you for trusting us with your child’s future.'}</p></div><a href="#management" className="home-read-more">read more</a></article>
        <article className="home-reference-card home-social-card"><h2>{homepage.social_title || 'Our Like Page'}</h2><div className="home-social-preview">{homepage.social_image ? <img src={mediaUrl(homepage.social_image, version)} alt={homepage.social_title || 'Social page'} /> : <FiImage />}</div><p>{homepage.social_text || 'Follow Mosharef Grammar School for campus news, events, and announcements.'}</p><ContentLink to={homepage.social_url} className="home-read-more">Follow page <FiArrowRight /></ContentLink></article>
      </section>
    </div>

    <div className="home-container home-layout home-secondary-layout"><div className="home-main-column">
      <section className="home-content-section"><div className="home-section-title"><h2>Notice Board</h2><ContentLink to="/notices">View all <FiArrowRight /></ContentLink></div><div className="home-notice-list">{notices.length ? notices.slice(0, 4).map((notice) => <article key={notice.id}><FiPlay /><div><strong>{notice.title}</strong><p>{notice.description}</p></div><time>{String(notice.notice_date || '').slice(0, 10)}</time></article>) : <p className="home-empty">No published notices yet.</p>}</div></section>
      <section className="home-feature-grid">{features.map((feature) => <article className="home-feature-card" key={feature.title}><span><IconFor name={feature.icon} /></span><div><h3>{feature.title}</h3><p>{feature.text}</p></div></article>)}</section>
      <section className="home-content-section" id="services"><div className="home-section-title"><h2>Quick Student Services</h2></div><div className="home-services-grid">{services.map((service) => <ContentLink to={service.url || '/login'} className="home-service-card" key={service.title}><span><IconFor name={service.icon} fallback={FiFileText} /></span><strong>{service.title}</strong><small>{service.subtitle}</small></ContentLink>)}</div></section>
      <section className="home-content-section"><div className="home-section-title"><h2>Our Dedicated Teachers</h2></div><div className="home-staff-grid">{staff.length ? staff.map((person) => <article className="home-staff-card" key={`${person.name}-${person.title}`}><div className="home-staff-photo">{person.photo ? <img src={mediaUrl(person.photo, version)} alt={person.name} /> : <FiUsers />}</div><strong>{person.name}</strong><small>{person.title}</small></article>) : <p className="home-empty">Our teaching team information will be published soon.</p>}</div></section>
    </div><aside className="home-sidebar"><section className="home-side-card home-side-contact"><h2>Contact Us</h2><p><FiMapPin /> {school.address || 'School address'}</p><p><FiPhone /> {school.phone || 'School phone'}</p><p>{school.email || 'School email'}</p></section><section className="home-side-card"><h2>Important Links</h2>{services.slice(0, 5).map((service) => <ContentLink to={service.url || '/login'} key={`side-${service.title}`}><FiPlay /> {service.title}</ContentLink>)}</section></aside></div>
    <footer className="home-footer"><div className="home-container home-footer-grid"><div><Link to="/" className="home-brand"><span className="home-logo">{school.logo ? <img src={mediaUrl(school.logo, school.updated_at)} alt="" /> : <FiHome />}</span><span><strong>{school.school_name}</strong><small>{homepage.footer_about || 'A welcoming school community focused on learning, character, and opportunity.'}</small></span></Link></div><div><h3>Useful links</h3><Link to="/online-admission">Online admission</Link><Link to="/verify-certificate">Verify certificate</Link><Link to="/login">Administration login</Link></div><div><h3>Get in touch</h3><p>{school.address}</p><p>{school.phone}</p><p>{school.email}</p></div></div><div className="home-container home-footer-bottom">© {new Date().getFullYear()} {school.school_name}. All rights reserved.</div></footer>
  </main>
}

export default Home
