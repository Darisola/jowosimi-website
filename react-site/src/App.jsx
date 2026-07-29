import React, { useEffect, useState } from 'react'
import './index.css'

async function postData(endpoint, formData, setStatus) {
  setStatus('Submitting...')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
    if (!res.ok) throw new Error('Failed')
    setStatus('Submitted successfully')
  } catch (e) {
    setStatus('Submission failed')
  }
}

function App() {
  const [year, setYear] = useState(new Date().getFullYear())
  const [articles, setArticles] = useState([])
  const [filter, setFilter] = useState('All')
  const [preorderStatus, setPreorderStatus] = useState('')
  const [bookingStatus, setBookingStatus] = useState('')
  const [contactStatus, setContactStatus] = useState('')

  useEffect(() => {
    setYear(new Date().getFullYear())
    loadArticles()
  }, [])

  useEffect(() => {
    // filter applied via render
  }, [filter])

  async function loadArticles() {
    try {
      const res = await fetch('/api/articles')
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      setArticles(data)
    } catch (e) {
      setArticles([])
    }
  }

  function renderArticles() {
    return articles
      .filter((a) => filter === 'All' || a.category === filter)
      .map((article) => (
        <article className="card article-card" data-category={article.category} key={article.id}>
          <h3>{article.title}</h3>
          <p className="article-meta">{article.category} • {article.date}</p>
          <p>{article.excerpt}</p>
          <a className="btn btn-secondary" href={article.link} target="_blank" rel="noreferrer">Read More</a>
        </article>
      ))
  }

  return (
    <div>
      <header className="site-header">
        <div className="container nav-bar">
          <a className="brand" href="#home">Hon. Jowosimi Olabamiji Enitan</a>
          <nav className="site-nav">
            <a href="#about">About</a>
            <a href="#expertise">Expertise</a>
            <a href="#publications">Publications</a>
            <a href="#book">Book</a>
            <a href="#media">Media</a>
            <a href="#booking">Booking</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Public Relations Consultant • Political Analyst • New Media Strategist</p>
              <h1>Shaping Narratives. Influencing Conversations. Driving Impact.</h1>
              <p className="hero-text">A trusted voice in public communications, strategic influence, political analysis, and thought leadership for institutions, brands, and public audiences.</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#booking">Book a Consultation</a>
                <a className="btn btn-secondary" href="#publications">View Publications</a>
              </div>
              <div className="hero-highlights">
                <span>Policy Communication</span>
                <span>Media Strategy</span>
                <span>Public Speaking</span>
              </div>
            </div>
            <div className="hero-card">
              <img src="/Main/PHOTO-2026-07-15-12-29-07.jpg" alt="Hon. Jowosimi Olabamiji Enitan speaking at an event" />
            </div>
          </div>
        </section>

        <section className="section section-alt" id="about">
          <div className="container about-grid">
            <div>
              <p className="eyebrow">About</p>
              <h2>Thoughtful strategy. Credible voice. Measurable influence.</h2>
              <p>Hon. Jowosimi Olabamiji Enitan is known for combining political insight, media intelligence, and strategic communication to shape public conversations with clarity and authority.</p>
              <p>His work focuses on helping leaders, institutions, and brands communicate with confidence, build public resonance, and sustain credibility across complex environments.</p>
            </div>
            <div className="card portrait-card">
              <img src="/Main/PHOTO-2026-06-01-14-14-44.jpg" alt="Professional portrait" />
              <ul className="about-list">
                <li>Communications strategist and public affairs advisor</li>
                <li>Political analyst and commentator</li>
                <li>Author, writer, and public speaker</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section" id="expertise">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">Areas of Expertise</p>
              <h2>Services designed for influence, visibility, and credibility.</h2>
            </div>
            <div className="card-grid">
              <article className="card service-card"><h3>Public Relations</h3><p>Strategic communications planning, media relations, brand reputation management, and executive positioning.</p></article>
              <article className="card service-card"><h3>Political Communication</h3><p>Policy messaging, public engagement strategy, campaign visibility, and stakeholder communication.</p></article>
              <article className="card service-card"><h3>New Media Strategy</h3><p>Digital campaigns, online visibility planning, content positioning, and audience engagement strategy.</p></article>
              <article className="card service-card"><h3>Public Speaking</h3><p>Keynotes, panel appearances, conferences, and events that require polished, high-impact delivery.</p></article>
              <article className="card service-card"><h3>Writing & Publishing</h3><p>Thought leadership articles, opinion pieces, speeches, editorial support, and publication strategy.</p></article>
              <article className="card service-card"><h3>Brand Influence</h3><p>Public awareness campaigns, partnerships, digital promotions, and visibility initiatives for brands.</p></article>
            </div>
          </div>
        </section>

        <section className="section section-alt" id="publications">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">Publications & Articles</p>
              <h2>Read the latest commentary, analysis, and thought leadership.</h2>
            </div>
            <div className="filter-row">
              {['All','Politics','Governance','Public Relations','Media','Leadership','Youth Development'].map((f) => (
                <button key={f} className={`filter-pill ${filter===f? 'active':''}`} onClick={()=>setFilter(f)}>{f}</button>
              ))}
            </div>
            <div className="card-grid article-grid" id="articleGrid">{renderArticles()}</div>
          </div>
        </section>

        <section className="section" id="book">
          <div className="container book-grid">
            <div className="card book-card">
              <p className="eyebrow">Upcoming Book</p>
              <h2>Shaping Public Narrative</h2>
              <p>A compelling guide to modern political communication, public trust, and the power of strategic narratives in leadership and influence.</p>
              <ul className="book-list"><li>Author's note on public communication and influence</li><li>Key themes on leadership, governance, and media strategy</li><li>Launch updates available soon</li></ul>
            </div>
            <div className="card form-card">
              <h3 >Pre-Order Now</h3>
              <PreorderForm status={preorderStatus} setStatus={setPreorderStatus} />
            </div>
          </div>
        </section>

        <section className="section section-alt" id="media">
          <div className="container">
            <div className="section-heading">
              <p className="eyebrow">Media Gallery</p>
              <h2>Moments from events, public appearances, and thought leadership engagements.</h2>
            </div>
            <div className="card-grid media-grid">
              <article className="card media-card">
                <div className="video-frame"><iframe src="https://www.tiktok.com/embed/v2/7661294221265095956" title="Featured TikTok video" allow="autoplay; fullscreen" allowFullScreen></iframe></div>
                <h3>Featured Interview Video</h3>
              </article>
              <article className="card media-card"><img src="/Main/PHOTO-2026-07-15-12-29-07.jpg" alt="Speaking engagement" /><h3>Speaking Engagements</h3></article>
              <article className="card media-card"><div className="video-frame"><iframe src="https://www.youtube.com/embed/jyuDYUN8YPg" title="Featured interview" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe></div><h3>Featured Interview</h3></article>
            </div>
          </div>
        </section>

        <section className="section" id="social">
          <div className="container social-grid">
            <div><p className="eyebrow">Social Hub</p><h2>Follow the conversation across major platforms.</h2></div>
            <div className="social-links"><a href="https://x.com/legendaryjoe?s=11&t=F4ShjY49JmGhbG6b3k5kCQ" target="_blank" rel="noreferrer"><i className="fa-brands fa-x-twitter"></i></a><a href="https://youtube.com/@chiefsandchill?si=xWV7Z8u7rjwUdsHi" target="_blank" rel="noreferrer"><i className="fa-brands fa-youtube"></i></a><a href="https://www.tiktok.com/@legendaryjoee?_r=1&_t=ZN-981uLXL0lSY" target="_blank" rel="noreferrer"><i className="fa-brands fa-tiktok"></i></a></div>
          </div>
        </section>

        <section className="section section-alt" id="booking">
          <div className="container booking-grid">
           <h3>Book a Service</h3>
           <div className="card form-card">
             <BookingForm status={bookingStatus} setStatus={setBookingStatus} />
           </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="section-heading"><p className="eyebrow">Testimonials</p><h2>Trusted by professionals, institutions, and public stakeholders.</h2></div>
            <div className="card-grid testimonial-grid"><article className="card quote-card"><p>“A rare blend of credibility, strategy, and communication intelligence.”</p><strong>— Public Official</strong></article><article className="card quote-card"><p>“An insightful voice that brings clarity to complex public conversations.”</p><strong>— Media Executive</strong></article><article className="card quote-card"><p>“Professional, polished, and deeply strategic in public engagement.”</p><strong>— Client Organization</strong></article></div>
          </div>
        </section>

        <section className="section section-alt" id="contact">
          <div className="container contact-grid">
            <h3>Contact Us</h3>
            <div className="card form-card">
              <ContactForm status={contactStatus} setStatus={setContactStatus} />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-row"><p>© <span id="year">{year}</span> Hon. Jowosimi Olabamiji Enitan. All rights reserved.</p><a href="/login.html">Administrator Portal</a></div>
      </footer>
    </div>
  )
}

function PreorderForm({ setStatus, status }) {
  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target).entries())
    await postData('/api/preorders', data, setStatus)
  }
  return (
    <form id="preorderForm" onSubmit={handleSubmit}>
      <input type="text" name="fullName" placeholder="Full Name" required />
      <input type="email" name="email" placeholder="Email" required />
      <input type="tel" name="phone" placeholder="Phone Number" required />
      <input type="text" name="country" placeholder="Country" required />
      <input type="number" name="quantity" min="1" placeholder="Quantity" required />
      <button className="btn btn-primary" type="submit">Pre-Order Now</button>
      <p className="form-status">{status}</p>
    </form>
  )
}

function BookingForm({ setStatus, status }) {
  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target).entries())
    await postData('/api/bookings', data, setStatus)
  }
  return (
    <form id="bookingForm" onSubmit={handleSubmit}>
      <input type="text" name="name" placeholder="Name" required />
      <input type="text" name="organization" placeholder="Organization" />
      <input type="email" name="email" placeholder="Email" required />
      <input type="tel" name="phone" placeholder="Phone Number" required />
      <select name="serviceRequired" required>
        <option value="">Select Service</option>
        <option>Public Relations Consulting</option>
        <option>Brand Influence & Promotion</option>
        <option>Media Appearances</option>
        <option>Public Speaking</option>
        <option>Political Communication Consulting</option>
        <option>Writing Services</option>
      </select>
      <input type="date" name="eventDate" />
      <input type="text" name="budgetRange" placeholder="Budget Range" />
      <textarea name="message" rows="4" placeholder="Tell us more about your project" />
      <button className="btn btn-primary" type="submit">Send Request</button>
      <p className="form-status">{status}</p>
    </form>
  )
}

function ContactForm({ setStatus, status }) {
  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target).entries())
    await postData('/api/contacts', data, setStatus)
  }
  return (
    <form id="contactForm" onSubmit={handleSubmit}>
      <input type="text" name="name" placeholder="Name" required />
      <input type="email" name="email" placeholder="Email" required />
      <textarea name="message" rows="4" placeholder="Your message" required />
      <button className="btn btn-primary" type="submit">Send Message</button>
      <p className="form-status">{status}</p>
    </form>
  )
}



export default App
