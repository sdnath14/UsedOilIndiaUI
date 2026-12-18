import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'

type IconName = 'menu' | 'bell' | 'building' | 'shop' | 'search' | 'sliders' | 'layers' | 'hourglass' | 'person' | 'check' | 'calendar' | 'chevron' | 'pin' | 'clock' | 'arrow' | 'customers' | 'clipboard' | 'home' | 'wallet' | 'chart' | 'close' | 'eye' | 'cancel' | 'dots' | 'back' | 'phone' | 'coins' | 'copy' | 'edit' | 'cash' | 'bank' | 'mobile' | 'right'
type JobStatus = 'Pending' | 'Assigned' | 'Picked up'
type Category = 'Retail' | 'Corporate'
type StatusFilter = 'All' | JobStatus
type Job = { id: string; name: string; location: string; time: string; oil: 'ULO' | 'UCO'; litres: number; status: JobStatus; category: Category }
type Payment = { id: number; date: string; name: string; amount: number; method: 'UPI' | 'NEFT' | 'Cash'; status: 'Requested' | 'Paid' | 'Cancelled' }

const jobs: Job[] = [
  { id: 'RJ-2084', name: 'Roy Bike Service', location: 'Dum Dum, Kolkata', time: 'Today, 10 AM – 12 PM', oil: 'ULO', litres: 25, status: 'Pending', category: 'Retail' },
  { id: 'RJ-2083', name: 'Mitra Snacks', location: 'Shyambazar, Kolkata', time: 'Today, 2 PM – 4 PM', oil: 'UCO', litres: 15, status: 'Assigned', category: 'Retail' },
  { id: 'RJ-2082', name: 'Das Auto Garage', location: 'Bally, Howrah', time: 'Yesterday, 4 PM', oil: 'ULO', litres: 35, status: 'Picked up', category: 'Retail' },
  { id: 'CJ-1036', name: 'Eastern Logistics', location: 'Salt Lake, Kolkata', time: 'Today, 11 AM – 1 PM', oil: 'ULO', litres: 120, status: 'Pending', category: 'Corporate' },
  { id: 'CJ-1035', name: 'Metro Food Services', location: 'Park Street, Kolkata', time: 'Today, 3 PM – 5 PM', oil: 'UCO', litres: 80, status: 'Assigned', category: 'Corporate' },
  { id: 'CJ-1034', name: 'Howrah Motor Works', location: 'Howrah, West Bengal', time: 'Yesterday, 2 PM', oil: 'ULO', litres: 150, status: 'Picked up', category: 'Corporate' },
]

const totals: Record<Category, Record<StatusFilter, number>> = {
  Retail: { All: 28, Pending: 10, Assigned: 8, 'Picked up': 10 },
  Corporate: { All: 12, Pending: 4, Assigned: 5, 'Picked up': 3 },
}

const initialPayments: Payment[] = [
  { id: 1, date: '18 Dec', name: 'Rajesh Kumar', amount: 3000, method: 'UPI', status: 'Requested' },
  { id: 2, date: '17 Dec', name: 'Amit Shah', amount: 10000, method: 'NEFT', status: 'Requested' },
  { id: 3, date: '16 Dec', name: 'Suman Das', amount: 5000, method: 'Cash', status: 'Requested' },
  { id: 4, date: '15 Dec', name: 'Neha Roy', amount: 2400, method: 'UPI', status: 'Requested' },
  { id: 5, date: '14 Dec', name: 'Arjun Sen', amount: 6000, method: 'NEFT', status: 'Requested' },
  { id: 6, date: '13 Dec', name: 'Rahul Dey', amount: 1500, method: 'Cash', status: 'Requested' },
  { id: 7, date: '12 Dec', name: 'Priya Singh', amount: 3500, method: 'UPI', status: 'Requested' },
  { id: 8, date: '11 Dec', name: 'Ravi Gupta', amount: 7000, method: 'NEFT', status: 'Requested' },
  { id: 9, date: '10 Dec', name: 'Aman Bose', amount: 4000, method: 'Cash', status: 'Requested' },
  { id: 10, date: '9 Dec', name: 'Rina Paul', amount: 2500, method: 'UPI', status: 'Requested' },
]

function Icon({ name, size = 24, className = '' }: { name: IconName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className, 'aria-hidden': true as const }
  const paths: Record<IconName, React.ReactNode> = {
    menu: <><path d="M3 7h26M3 16h26M3 25h26" /></>,
    bell: <><path d="M7 24h18c-2.5-2-3-5-3-9a6 6 0 0 0-12 0c0 4-.5 7-3 9Z" /><path d="M13 27a3 3 0 0 0 6 0" /></>,
    building: <><path d="M3 29h26M7 29V13h7V4h11v25M14 29V13M18 9h2M18 15h2M18 21h2M10 18h1M10 23h1M23 15h1M23 21h1" /></>,
    shop: <><path d="M5 13 8 4h16l3 9v3a4 4 0 0 1-4 0 4 4 0 0 1-7 0 4 4 0 0 1-7 0 4 4 0 0 1-4 0v-3ZM7 17v12h18V17M13 29v-9h6v9" /></>,
    search: <><circle cx="14" cy="14" r="10" /><path d="m22 22 7 7" /></>,
    sliders: <><path d="M4 8h24M4 16h24M4 24h24" /><circle cx="12" cy="8" r="3" fill="white" /><circle cx="21" cy="16" r="3" fill="white" /><circle cx="13" cy="24" r="3" fill="white" /></>,
    layers: <><path d="m16 3 13 7-13 7L3 10l13-7ZM3 16l13 7 13-7M3 22l13 7 13-7" /></>,
    hourglass: <><path d="M7 3h18M7 29h18M9 3c0 7 2 9 7 13-5 4-7 6-7 13M23 3c0 7-2 9-7 13 5 4 7 6 7 13" /></>,
    person: <><circle cx="16" cy="9" r="6" /><path d="M5 29v-3c0-6 5-9 11-9s11 3 11 9v3H5Z" /></>,
    check: <><circle cx="16" cy="16" r="13" /><path d="m10 16 4 4 8-9" /></>,
    calendar: <><rect x="3" y="6" width="26" height="23" rx="2" /><path d="M9 3v6M23 3v6M3 13h26" /></>,
    chevron: <path d="m8 12 8 8 8-8" />,
    pin: <><path d="M26 13c0 8-10 16-10 16S6 21 6 13a10 10 0 1 1 20 0Z" /><circle cx="16" cy="13" r="3" /></>,
    clock: <><circle cx="16" cy="16" r="13" /><path d="M16 7v9l6 4" /></>,
    arrow: <><path d="M3 16h25m-9-9 9 9-9 9" /></>,
    customers: <><circle cx="11" cy="11" r="5" /><path d="M2 27v-2c0-5 4-8 9-8s9 3 9 8v2H2ZM22 7a5 5 0 0 1 1 10M22 18c5 0 8 3 8 8v1h-7" /></>,
    clipboard: <><rect x="5" y="5" width="22" height="25" rx="2" /><rect x="11" y="2" width="10" height="6" rx="2" fill="white" /><path d="m10 15 2 2 3-3M18 16h5m-13 7 2 2 3-3m3 2h5" /></>,
    home: <><path d="M3 14 16 3l13 11M7 11v18h18V11M13 29v-9h6v9" /></>,
    wallet: <><rect x="3" y="8" width="26" height="20" rx="3" /><path d="M3 10V6l21-4v6M22 16h7v7h-7a3.5 3.5 0 0 1 0-7Z" /></>,
    chart: <><rect x="3" y="19" width="5" height="10" rx="1" /><rect x="13" y="12" width="5" height="17" rx="1" /><rect x="23" y="3" width="5" height="26" rx="1" /></>,
    close: <path d="M6 6 26 26M26 6 6 26" />,
    eye: <><path d="M2 16s5-8 14-8 14 8 14 8-5 8-14 8S2 16 2 16Z"/><circle cx="16" cy="16" r="4"/></>,
    cancel: <><circle cx="16" cy="16" r="13"/><path d="m11 11 10 10m0-10L11 21"/></>,
    dots: <><circle cx="6" cy="16" r="1.5" fill="currentColor"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/><circle cx="26" cy="16" r="1.5" fill="currentColor"/></>,
    back: <path d="M27 16H4m10-10L4 16l10 10" />,
    phone: <path d="M7 3 4 6c-2 2 1 10 7 16s14 9 16 7l3-3-8-7-4 4c-4-2-7-5-9-9l4-4-6-7Z" />,
    coins: <><ellipse cx="11" cy="24" rx="8" ry="4"/><path d="M3 19v5m16-5v5M3 19c0-2 4-4 8-4s8 2 8 4"/><ellipse cx="21" cy="8" rx="8" ry="4"/><path d="M13 8v10m16-10v10c0 2-4 4-8 4"/></>,
    copy: <><rect x="10" y="4" width="18" height="21" rx="2"/><path d="M22 25v3H6a2 2 0 0 1-2-2V9h6"/></>,
    edit: <><path d="m5 23 18-18 5 5-18 18-6 1 1-6ZM20 8l5 5"/></>,
    cash: <><rect x="3" y="7" width="26" height="18" rx="2"/><circle cx="16" cy="16" r="4"/><path d="M3 12c4 0 5-1 5-5m21 5c-4 0-5-1-5-5M3 20c4 0 5 1 5 5m21-5c-4 0-5 1-5 5"/></>,
    bank: <><path d="m2 12 14-9 14 9H2ZM5 15v11m7-11v11m8-11v11m7-11v11M2 29h28M3 26h26"/></>,
    mobile: <><rect x="8" y="2" width="16" height="28" rx="3"/><path d="M8 25h16"/><circle cx="16" cy="27" r=".7" fill="currentColor"/></>,
    right: <path d="m11 4 12 12-12 12" />,
  }
  return <svg {...common}>{paths[name]}</svg>
}

function Logo() {
  return <div className="brand" aria-label="UsedOilIndia Admin">
    <svg className="brand-mark" viewBox="0 0 48 62" aria-hidden="true"><path fill="#064457" d="M29 1C34 17 14 27 8 39-1 57 13 61 26 60 13 55 10 45 18 35 27 24 34 14 29 1Z"/><path fill="#1fb700" d="M31 20c-1 11-10 17-10 27 0 8 6 13 13 13 9 0 14-7 12-15-1-8-10-14-15-25Z"/><path fill="#70ef24" d="M34 31c1 9-7 14-6 22 0 4 3 7 6 7 8 0 12-7 9-14-2-5-7-10-9-15Z"/></svg>
    <div className="brand-words"><div className="brand-name">UsedOilIndia<span>®</span></div><div className="brand-admin">Admin</div></div>
  </div>
}

function OilDrop({ oil }: { oil: Job['oil'] }) {
  return <svg className={`oil-drop ${oil.toLowerCase()}`} viewBox="0 0 32 38" aria-hidden="true"><path d="M16 1C12 8 2 17 2 24a14 14 0 0 0 28 0C30 17 20 8 16 1Z" fill="currentColor"/></svg>
}

function PaymentPage({ onNotice, onViewDetails }: { onNotice: (message: string) => void; onViewDetails: (payment: Payment) => void }) {
  const [payments, setPayments] = useState(initialPayments)
  const [openMenu, setOpenMenu] = useState<number | null>(3)
  const amountFormat = new Intl.NumberFormat('en-IN')

  const updatePayment = (id: number, status: Payment['status']) => {
    setPayments(items => items.map(item => item.id === id ? { ...item, status } : item))
    setOpenMenu(null)
    onNotice(status === 'Paid' ? 'Payment marked as paid.' : 'Transaction cancelled.')
  }

  return <main className="payment-main">
    <section className="payment-table" aria-label="Payment requests">
      <div className="payment-row payment-heading"><span>Date</span><span>Name</span><span>Amount</span><span>Method</span><span>Action</span></div>
      {payments.map(payment => <div key={payment.id} className={`payment-row payment-entry ${openMenu === payment.id ? 'menu-active' : ''} ${payment.status !== 'Requested' ? 'updated' : ''}`}>
        <span className="payment-date">{payment.date}</span>
        <strong className="payment-name">{payment.name}</strong>
        <strong className="payment-amount">₹{amountFormat.format(payment.amount)}</strong>
        <span className={`payment-method ${payment.method.toLowerCase()}`}>{payment.method}</span>
        <div className="payment-action-wrap"><button className={`payment-action ${openMenu === payment.id ? 'active' : ''}`} aria-label={`Actions for ${payment.name}`} aria-expanded={openMenu === payment.id} onClick={() => setOpenMenu(value => value === payment.id ? null : payment.id)}><Icon name="dots" size={20} /></button>
          {openMenu === payment.id && <div className="payment-action-menu">
            <button onClick={() => { onViewDetails(payment); setOpenMenu(null) }}><Icon name="eye" size={20} />View Details</button>
            <button onClick={() => updatePayment(payment.id, 'Paid')} disabled={payment.status !== 'Requested'}><Icon name="check" size={20} />Mark as Paid</button>
            <button className="cancel-option" onClick={() => updatePayment(payment.id, 'Cancelled')} disabled={payment.status !== 'Requested'}><Icon name="cancel" size={20} />Cancel Transaction</button>
            <button onClick={() => { setOpenMenu(null); onNotice(`Last jobs for ${payment.name} will appear when job history is connected.`) }}><Icon name="clock" size={20} />View Last Jobs</button>
          </div>}
        </div>
      </div>)}
    </section>
  </main>
}

function PaymentDetail({ payment, onNotice }: { payment: Payment; onNotice: (message: string) => void }) {
  const [qrUrl, setQrUrl] = useState('')
  const upiId = `${payment.name.split(' ')[0].toLowerCase()}@demo`
  const phone = payment.id === 1 ? '+91 98••• ••210' : `+91 98••• ••${210 + payment.id - 1}`
  useEffect(() => {
    if (payment.method !== 'UPI') return
    QRCode.toDataURL(upiId, { width: 240, margin: 1, color: { dark: '#000000', light: '#ffffff' } }).then(setQrUrl)
  }, [payment.method, upiId])
  const copyUpi = async () => { await navigator.clipboard.writeText(upiId); onNotice('UPI ID copied.') }

  return <main className="payment-detail-main"><section className="payment-detail-card">
    <div className="detail-row user-detail"><Icon name="person" size={27} /><span>User</span><strong>{payment.name}</strong><em className={`detail-status ${payment.status.toLowerCase()}`}>{payment.status === 'Requested' ? 'Pending' : payment.status}</em></div>
    <div className="detail-row"><Icon name="phone" size={26} /><span>Phone</span><strong>{phone}</strong></div>
    <div className="detail-row amount-detail"><Icon name="coins" size={27} /><span>Amount</span><strong>₹{new Intl.NumberFormat('en-IN').format(payment.amount)}</strong></div>
    <h2>Payout Details</h2>
    {payment.method === 'UPI' ? <div className="payout-content"><div className="payout-id"><span>UPI ID</span><div><strong>{upiId}</strong><button aria-label="Copy UPI ID" onClick={copyUpi}><Icon name="copy" size={22} /></button></div></div><div className="qr-area">{qrUrl && <img src={qrUrl} alt={`Sample QR for ${upiId}`} />}<span>Sample QR</span></div></div> : <div className="payout-other"><span>{payment.method === 'NEFT' ? 'Bank transfer' : 'Cash payout'}</span><strong>{payment.method === 'NEFT' ? 'Account details pending' : 'Pay at collection'}</strong></div>}
  </section></main>
}

function DashboardPage({ onOpenPayments }: { onOpenPayments: () => void }) {
  const [period, setPeriod] = useState<'This month' | 'Last month' | 'This year'>('This month')
  const [periodOpen, setPeriodOpen] = useState(false)
  const [profileName, setProfileName] = useState('Admin')
  const [draftName, setDraftName] = useState('Admin')
  const [editingProfile, setEditingProfile] = useState(false)
  const totalsByPeriod = { 'This month': { amount: '₹1,25,000', count: 24 }, 'Last month': { amount: '₹98,000', count: 19 }, 'This year': { amount: '₹9,80,000', count: 186 } }
  const methods = [
    { name: 'Cash', count: 8, amount: '₹40,000', icon: 'cash' as const },
    { name: 'NEFT', count: 6, amount: '₹55,000', icon: 'bank' as const },
    { name: 'UPI', count: 10, amount: '₹30,000', icon: 'mobile' as const },
  ]
  const recent = [
    { initials: 'RK', name: 'Rajesh Kumar', meta: 'UPI · 14 Dec', amount: '₹3,000', status: 'Pending' },
    { initials: 'AS', name: 'Amit Shah', meta: 'NEFT · 13 Dec', amount: '₹10,000', status: 'Paid' },
    { initials: 'SD', name: 'Suman Das', meta: 'Cash · 12 Dec', amount: '₹5,000', status: 'Paid' },
  ]

  return <main className="dashboard-main">
    <section className="profile-card"><div className="profile-avatar"><Icon name="person" size={35} /></div><div className="profile-identity"><strong>{profileName}</strong><span>UsedOilIndia</span></div><button aria-label="Edit profile" className="profile-edit" onClick={() => { setDraftName(profileName); setEditingProfile(true) }}><Icon name="edit" size={25} /></button></section>

    <div className="dashboard-heading withdrawal-heading"><h2>Withdrawal requests</h2><div className="dashboard-period"><button aria-expanded={periodOpen} onClick={() => setPeriodOpen(value => !value)}>{period}<Icon name="chevron" size={16} /></button>{periodOpen && <div className="dashboard-period-menu">{(['This month', 'Last month', 'This year'] as const).map(option => <button key={option} onClick={() => { setPeriod(option); setPeriodOpen(false) }}>{option}</button>)}</div>}</div></div>
    <section className="withdrawal-summary"><Icon name="wallet" size={43} /><div><span>Total requested</span><strong>{totalsByPeriod[period].amount}</strong></div><div className="summary-divider"/><div className="request-count"><span>Requests</span><strong>{totalsByPeriod[period].count}</strong></div></section>

    <h2 className="dashboard-subtitle">By payment method</h2>
    <section className="method-card">{methods.map(method => <button className="method-row" key={method.name} onClick={onOpenPayments}><span className={`method-icon ${method.name.toLowerCase()}`}><Icon name={method.icon} size={32} /></span><span className="method-description"><strong>{method.name}</strong><small>{method.count} requests</small></span><strong className="method-total">{method.amount}</strong><Icon name="right" size={20} /></button>)}</section>

    <div className="dashboard-heading recent-heading"><h2>Recent requests</h2><button className="view-all" onClick={onOpenPayments}>View all</button></div>
    <section className="recent-card">{recent.map(item => <div className="recent-row" key={item.initials}><span className="recent-avatar">{item.initials}</span><span className="recent-person"><strong>{item.name}</strong><small>{item.meta}</small></span><span className="recent-total"><strong>{item.amount}</strong><small className={item.status.toLowerCase()}>{item.status}</small></span></div>)}</section>

    {editingProfile && <div className="overlay modal-overlay" onClick={() => setEditingProfile(false)}><section className="job-modal profile-modal" role="dialog" aria-modal="true" aria-label="Edit profile" onClick={event => event.stopPropagation()}><button className="icon-button modal-close" aria-label="Close edit profile" onClick={() => setEditingProfile(false)}><Icon name="close" /></button><h2>Edit profile</h2><label>Display name<input value={draftName} onChange={event => setDraftName(event.target.value)} maxLength={30} /></label><button className="assign-button modal-action" onClick={() => { if (draftName.trim()) setProfileName(draftName.trim()); setEditingProfile(false) }}>Save</button></section></div>}
  </main>
}

function App() {
  const [activeTab, setActiveTab] = useState<'Jobs' | 'Payment' | 'Dashboard'>(() => { const params = new URLSearchParams(window.location.search); return params.get('tab') === 'payment' || params.has('detail') ? 'Payment' : params.get('tab') === 'dashboard' ? 'Dashboard' : 'Jobs' })
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(() => initialPayments.find(payment => payment.id === Number(new URLSearchParams(window.location.search).get('detail'))) ?? null)
  const [category, setCategory] = useState<Category>('Retail')
  const [filter, setFilter] = useState<StatusFilter>('All')
  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [oilFilter, setOilFilter] = useState<'All' | 'ULO' | 'UCO'>('All')
  const [period, setPeriod] = useState('This month')
  const [showPeriods, setShowPeriods] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notice, setNotice] = useState('')

  const visibleJobs = useMemo(() => jobs.filter(job => job.category === category && (filter === 'All' || job.status === filter) && (oilFilter === 'All' || job.oil === oilFilter) && (period !== 'Today' || job.time.startsWith('Today')) && `${job.id} ${job.name} ${job.location}`.toLowerCase().includes(query.trim().toLowerCase())), [category, filter, oilFilter, period, query])

  const chooseCategory = (next: Category) => { setCategory(next); setFilter('All'); setOilFilter('All'); setQuery('') }
  const handleNav = (label: string) => { if (label === 'Jobs' || label === 'Payment' || label === 'Dashboard') { setActiveTab(label); setSelectedPayment(null); setNotice(''); window.history.replaceState(null, '', label === 'Jobs' ? window.location.pathname : `?tab=${label.toLowerCase()}`) } else setNotice(`${label} tab is ready for your next design.`) }
  const viewPayment = (payment: Payment) => { setSelectedPayment(payment); window.history.replaceState(null, '', `?tab=payment&detail=${payment.id}`) }
  const backToPayments = () => { setSelectedPayment(null); window.history.replaceState(null, '', '?tab=payment') }

  return <div className="app-shell">
    <header className="hero">
      <div className="hero-top">
        {selectedPayment ? <button className="icon-button top-icon" aria-label="Back to payment requests" onClick={backToPayments}><Icon name="back" size={26} /></button> : <button className="icon-button top-icon" aria-label="Open menu" onClick={() => setShowMenu(true)}><Icon name="menu" size={26} /></button>}
        <Logo />
        <button className="icon-button top-icon notification-button" aria-label="Notifications" onClick={() => setShowNotifications(true)}><Icon name="bell" size={25} />{activeTab === 'Payment' && <span className="notification-count">3</span>}</button>
      </div>
      <h1>{selectedPayment ? 'Payment' : activeTab === 'Payment' ? 'Payment Requests' : activeTab}</h1>
      <svg className="hero-wave" viewBox="0 0 440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80c80 0 118-2 166-13 42-10 65-27 110-22 40 4 64 13 100-2 24-11 44-26 64-27v64Z" fill="#c8f8d2" opacity=".65"/><path d="M0 80c82-2 141-6 199-16 56-10 71-19 111-13 44 7 80 21 130-9v38Z" fill="#9beeea" opacity=".8"/></svg>
    </header>

    {activeTab === 'Jobs' ? <main>
      <section className="category-grid" aria-label="Job categories">
        <button className={`category-card ${category === 'Corporate' ? 'active' : ''}`} onClick={() => chooseCategory('Corporate')}><Icon name="building" size={39} /><strong>Corporate Jobs</strong><span>12</span></button>
        <button className={`category-card ${category === 'Retail' ? 'active' : ''}`} onClick={() => chooseCategory('Retail')}><Icon name="shop" size={39} /><strong>Retail Jobs</strong><span>28</span></button>
      </section>

      <div className="search-row">
        <label className="search-box"><Icon name="search" size={23} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or job ID" aria-label="Search by name or job ID" /></label>
        <button className={`filter-toggle ${showFilters ? 'selected' : ''}`} aria-label="More filters" aria-expanded={showFilters} onClick={() => setShowFilters(value => !value)}><Icon name="sliders" size={25} /></button>
      </div>

      <div className="status-filters" role="group" aria-label="Filter by status">
        {([['All', 'layers'], ['Pending', 'hourglass'], ['Assigned', 'person'], ['Picked up', 'check']] as const).map(([status, icon]) => <button key={status} className={`status-pill ${filter === status ? 'active' : ''}`} onClick={() => setFilter(status)}><Icon name={icon} size={17} /><span>{status} <b>{totals[category][status]}</b></span></button>)}
      </div>

      {showFilters && <div className="more-filters"><span>Oil type</span><div className="oil-filters">{(['All', 'ULO', 'UCO'] as const).map(oil => <button key={oil} className={oilFilter === oil ? 'active' : ''} onClick={() => setOilFilter(oil)}>{oil}</button>)}</div></div>}

      <div className="section-title"><h2>{category} jobs</h2><div className="period-wrap"><button className="period-button" aria-expanded={showPeriods} onClick={() => setShowPeriods(value => !value)}><Icon name="calendar" size={19} />{period}<Icon name="chevron" size={16} /></button>{showPeriods && <div className="period-menu">{['This month', 'This week', 'Today'].map(option => <button key={option} onClick={() => { setPeriod(option); setShowPeriods(false) }}>{option}</button>)}</div>}</div></div>

      <div className="job-list">{visibleJobs.length ? visibleJobs.map(job => <article className="job-card" key={job.id}>
        <div className="job-top"><span className="job-id">#{job.id}</span><span className={`status-badge ${job.status.toLowerCase().replace(' ', '-')}`}>{job.status}</span></div>
        <h3>{job.name}</h3>
        <div className="job-meta"><div><Icon name="pin" size={15} /><span>{job.location}</span></div><div><Icon name="clock" size={15} /><span>{job.time}</span></div></div>
        <div className="job-footer"><div className="oil-info"><OilDrop oil={job.oil} /><strong>{job.oil} · {job.litres} L</strong></div><button className={job.status === 'Pending' ? 'assign-button' : 'details-button'} onClick={() => setSelectedJob(job)}>{job.status === 'Pending' ? 'Assign driver' : 'View details'}<Icon name="arrow" size={19} /></button></div>
      </article>) : <div className="empty-state">No {category.toLowerCase()} jobs match your search.</div>}</div>
    </main> : activeTab === 'Dashboard' ? <DashboardPage onOpenPayments={() => handleNav('Payment')} /> : selectedPayment ? <PaymentDetail payment={selectedPayment} onNotice={setNotice} /> : <PaymentPage onNotice={setNotice} onViewDetails={viewPayment} />}

    <nav className="bottom-nav" aria-label="Main navigation">{([['Customer', 'customers'], ['Jobs', 'clipboard'], ['Dashboard', 'home'], ['Payment', 'wallet'], ['Analytics', 'chart']] as const).map(([label, icon]) => <button key={label} className={`nav-item ${label === activeTab ? 'active' : ''}`} onClick={() => handleNav(label)}><Icon name={icon} size={27} /><span>{label}</span></button>)}</nav>

    {showMenu && <div className="overlay" onClick={() => setShowMenu(false)}><aside className="drawer" onClick={event => event.stopPropagation()}><div className="drawer-head"><Logo /><button className="icon-button" aria-label="Close menu" onClick={() => setShowMenu(false)}><Icon name="close" /></button></div><p>Admin menu</p>{['Customer', 'Jobs', 'Dashboard', 'Payment', 'Analytics'].map(label => <button key={label} onClick={() => { setShowMenu(false); handleNav(label) }}>{label}</button>)}</aside></div>}
    {showNotifications && <div className="overlay" onClick={() => setShowNotifications(false)}><aside className="drawer right" onClick={event => event.stopPropagation()}><div className="drawer-head"><h2>Notifications</h2><button className="icon-button" aria-label="Close notifications" onClick={() => setShowNotifications(false)}><Icon name="close" /></button></div><p>You're all caught up.</p></aside></div>}
    {selectedJob && <div className="overlay modal-overlay" onClick={() => setSelectedJob(null)}><section className="job-modal" role="dialog" aria-modal="true" aria-label={`Job ${selectedJob.id}`} onClick={event => event.stopPropagation()}><button className="icon-button modal-close" aria-label="Close job details" onClick={() => setSelectedJob(null)}><Icon name="close" /></button><span className="job-id">#{selectedJob.id}</span><h2>{selectedJob.name}</h2><span className={`status-badge ${selectedJob.status.toLowerCase().replace(' ', '-')}`}>{selectedJob.status}</span><p><Icon name="pin" size={18} />{selectedJob.location}</p><p><Icon name="clock" size={18} />{selectedJob.time}</p><div className="modal-oil"><OilDrop oil={selectedJob.oil} />{selectedJob.oil} · {selectedJob.litres} L</div>{selectedJob.status === 'Pending' && <button className="assign-button modal-action" onClick={() => { setSelectedJob(null); setNotice('Driver assignment will be available when your team data is connected.') }}>Assign driver <Icon name="arrow" size={19} /></button>}</section></div>}
    {notice && <div className="toast" role="status">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}>×</button></div>}
  </div>
}

export default App
