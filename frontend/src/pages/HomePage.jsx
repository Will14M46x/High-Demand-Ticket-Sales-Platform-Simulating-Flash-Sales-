import { Link } from 'react-router-dom'
import { Ticket, Zap, Shield, Clock, ArrowRight, Activity } from 'lucide-react'

const stats = [
  { value: '0', label: 'Tickets oversold' },
  { value: '<100ms', label: 'Median response' },
  { value: '1000+', label: 'Concurrent users' },
  { value: '99.9%', label: 'Target uptime' },
]

const features = [
  { icon: Zap, title: 'Lightning fast', desc: 'Tuned to absorb thousands of simultaneous purchase attempts without buckling.' },
  { icon: Shield, title: 'Secure by default', desc: 'JWT-secured microservices with optional Firebase / OAuth 2.0 sign-in.' },
  { icon: Clock, title: 'Fair queueing', desc: 'A Redis-backed waiting room gives everyone an orderly, first-come place in line.' },
  { icon: Ticket, title: 'Never oversell', desc: 'Atomic inventory updates with optimistic locking guarantee integrity under load.' },
]

const services = [
  { name: 'Auth Service', port: ':8081', desc: 'Sign-up, login, JWT issuance' },
  { name: 'Inventory Service', port: ':8082', desc: 'Events & ticket integrity' },
  { name: 'Waiting Room', port: ':8083', desc: 'Queue & rate limiting' },
  { name: 'Booking Service', port: ':8084', desc: 'Holds, orders, payment' },
]

function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-radial">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent-400/20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute top-40 -left-24 h-72 w-72 rounded-full bg-primary-400/20 blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="container-page py-24 sm:py-28">
          <div className="text-center max-w-3xl mx-auto animate-fade-up">
            <span className="badge badge-info mb-6">
              <Activity className="h-3.5 w-3.5" /> Built for flash-sale traffic
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.05]">
              Flash sales,
              <br />
              <span className="gradient-text">done right.</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
              A production-grade microservices platform that handles extreme concurrency and
              guarantees absolute inventory integrity — even when everyone shows up at once.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/events" className="btn btn-gradient text-base px-7 py-3">
                Browse Events <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/signup" className="btn btn-secondary text-base px-7 py-3">
                Get Started
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card text-center py-6">
                <div className="text-3xl md:text-4xl font-extrabold gradient-text">{s.value}</div>
                <div className="text-sm text-slate-500 mt-2">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-page py-20">
        <h2 className="text-3xl font-bold text-center text-slate-900">Built for scale & reliability</h2>
        <p className="text-center text-slate-500 mt-3 max-w-xl mx-auto">
          Every layer is designed around one rule: stay correct under pressure.
        </p>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card card-hover">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 mb-4">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1.5">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section className="bg-slate-900 py-20">
        <div className="container-page">
          <h2 className="text-3xl font-bold text-center text-white">Microservices architecture</h2>
          <p className="text-center text-slate-400 mt-3">Independent, independently scalable services.</p>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((svc) => (
              <div key={svc.name} className="rounded-2xl border border-slate-800 bg-slate-800/40 p-6 transition-colors hover:border-primary-500/50">
                <div className="text-primary-300 font-semibold">{svc.name}</div>
                <div className="text-2xl font-bold text-white mt-1">{svc.port}</div>
                <p className="text-sm text-slate-400 mt-2">{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient px-8 py-14 text-center shadow-glow">
          <div className="pointer-events-none absolute inset-0 opacity-20 [background:radial-gradient(600px_200px_at_50%_0,white,transparent)]" />
          <h2 className="relative text-3xl font-bold text-white">Ready to get started?</h2>
          <p className="relative mt-3 text-white/85 text-lg">Create an account and experience fair, fast ticketing.</p>
          <Link to="/signup" className="relative mt-8 inline-flex btn bg-white text-primary-700 hover:bg-slate-100 text-base px-7 py-3">
            Create Account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage
