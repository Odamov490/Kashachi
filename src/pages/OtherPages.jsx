import { useState, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, SlidersHorizontal, Eye, EyeOff, Baby, ArrowLeft, Check, Package, ShoppingBag, BarChart2, Settings, Plus, Edit3, Trash2, TrendingUp, Star, Bell, Shield, Users, LayoutDashboard, Truck, MapPin, Phone, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { authService } from '../lib/firebase.js';
import { useApp } from '../contexts/AppContext.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import { Btn, Modal, FormGroup, Input, Textarea, Select, EmptyState, Spinner, Badge, ProgressBar, Stars, Avatar } from '../components/ui/index.jsx';
import StoreCard from '../components/stores/StoreCard.jsx';
import { cn, formatPrice, isOpen } from '../lib/utils.js';

const BRANDS = ['Nestle','Heinz','Hipp','Fruto Nyanya','Gerber','Bebi','Semper'];
const AGES   = [{m:4,l:'4+ oy'},{m:6,l:'6+ oy'},{m:8,l:'8+ oy'},{m:12,l:'12+ oy'},{m:18,l:'18+ oy'},{m:24,l:'2+ yosh'}];
const CATS   = ['kasha','puree','milk','juice','formula','snack','yogurt','soup'];

// ─── SEARCH PAGE ─────────────────────────────────────────────────────────────
export function SearchPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [brand, setBrand] = useState('');
  const [age, setAge] = useState('');
  const [cat, setCat] = useState('');
  const [delivery, setDelivery] = useState(false);
  const [inStock, setInStock] = useState(true);
  const [organic, setOrganic] = useState(false);
  const activeCount = [brand, age, cat, delivery, organic].filter(Boolean).length;

  const FilterChip = ({ label, active, onClick }) => (
    <button onClick={onClick} style={{
      padding:'6px 14px', borderRadius:20, border:`1.5px solid ${active?'#16a34a':'#e5e7eb'}`,
      background: active ? '#16a34a' : 'white', color: active ? 'white' : '#374151',
      fontSize:'.78rem', fontWeight:600, cursor:'pointer', transition:'all .2s', flexShrink:0,
      fontFamily:'Nunito Sans,sans-serif',
    }}>{label}</button>
  );

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      {/* Sticky search bar */}
      <div style={{ background:'white', borderBottom:'1px solid #f3f4f6', position:'sticky', top:64, zIndex:50 }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'12px 20px', display:'flex', gap:10, alignItems:'center' }}>
          <div style={{ flex:1, display:'flex', alignItems:'center', gap:10, background:'#f9fafb', border:'1.5px solid #e5e7eb', borderRadius:12, padding:'10px 16px', transition:'all .2s' }}>
            <Search size={15} color="#9ca3af" style={{ flexShrink:0 }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('hero.placeholder')}
              style={{ flex:1, background:'none', border:'none', outline:'none', fontSize:'.9rem', color:'#1a1a1a', fontFamily:'Nunito Sans,sans-serif' }}
            />
            {q && <button onClick={() => setQ('')} style={{ background:'none', border:'none', cursor:'pointer', color:'#9ca3af' }}><X size={14}/></button>}
          </div>
          <button onClick={() => setFiltersOpen(p=>!p)} style={{ position:'relative', display:'flex', alignItems:'center', gap:6, padding:'10px 16px', borderRadius:12, border:`1.5px solid ${filtersOpen?'#16a34a':'#e5e7eb'}`, background:filtersOpen?'#16a34a':'white', color:filtersOpen?'white':'#374151', fontWeight:600, fontSize:'.875rem', cursor:'pointer', transition:'all .2s', fontFamily:'Nunito Sans,sans-serif' }}>
            <SlidersHorizontal size={15}/><span className="hide-mobile">{t('search.filters')}</span>
            {activeCount>0 && <span style={{ position:'absolute', top:-6, right:-6, width:18, height:18, background:'#eab308', color:'#1a1a1a', borderRadius:'50%', fontSize:'.65rem', fontWeight:900, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Nunito,sans-serif' }}>{activeCount}</span>}
          </button>
        </div>
        {filtersOpen && (
          <div style={{ borderTop:'1px solid #f3f4f6', padding:'14px 20px' }} className="animate-fade-in">
            <div style={{ maxWidth:1200, margin:'0 auto', display:'flex', flexDirection:'column', gap:12 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div>
                  <div style={{ fontSize:'.72rem', fontWeight:800, color:'#6b7280', marginBottom:8, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('search.brand')}</div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {BRANDS.map(b => <FilterChip key={b} label={b} active={brand===b} onClick={() => setBrand(p=>p===b?'':b)} />)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize:'.72rem', fontWeight:800, color:'#6b7280', marginBottom:8, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('search.age')}</div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {AGES.map(a => <FilterChip key={a.m} label={a.l} active={age===String(a.m)} onClick={() => setAge(p=>p===String(a.m)?'':String(a.m))} />)}
                  </div>
                </div>
              </div>
              <div>
                <div style={{ fontSize:'.72rem', fontWeight:800, color:'#6b7280', marginBottom:8, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('search.category')}</div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {CATS.map(c => <FilterChip key={c} label={t(`categories.${c}`)} active={cat===c} onClick={() => setCat(p=>p===c?'':c)} />)}
                </div>
              </div>
              <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
                <FilterChip label={`🚚 ${t('search.delivery')}`} active={delivery} onClick={() => setDelivery(p=>!p)} />
                <FilterChip label={`✓ ${t('search.inStock')}`} active={inStock} onClick={() => setInStock(p=>!p)} />
                <FilterChip label={`🌱 ${t('search.organic')}`} active={organic} onClick={() => setOrganic(p=>!p)} />
                {activeCount>0 && (
                  <button onClick={() => { setBrand(''); setAge(''); setCat(''); setDelivery(false); setInStock(true); setOrganic(false); }}
                    style={{ display:'flex', alignItems:'center', gap:4, color:'#ef4444', background:'none', border:'none', cursor:'pointer', fontSize:'.8rem', fontWeight:700, marginLeft:'auto', fontFamily:'Nunito Sans,sans-serif' }}
                  ><X size={14}/>{t('search.clear')}</button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Empty state */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'40px 20px' }}>
        <div style={{ textAlign:'center', paddingTop:60 }}>
          <div style={{ fontSize:'4rem', marginBottom:16, opacity:.6 }}>🔍</div>
          <h3 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, color:'#374151', marginBottom:8 }}>{q ? t('search.noResults') : 'Qidirish boshlang'}</h3>
          <p style={{ color:'#9ca3af', fontSize:'.875rem', maxWidth:280, margin:'0 auto' }}>{q ? t('search.noResultsSub') : "Mahsulot nomi, brend yoki kategoriyani kiriting"}</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginTop:20 }}>
            {['Nestle kasha','Hipp pyure','6 oy uchun','Fruto Nyanya'].map(s => (
              <button key={s} onClick={() => setQ(s)} style={{ padding:'8px 16px', background:'#f0fdf4', color:'#15803d', border:'1.5px solid #bbf7d0', borderRadius:12, fontSize:'.85rem', fontWeight:700, cursor:'pointer', fontFamily:'Nunito,sans-serif' }}>{s}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
export function AuthPage() {
  const { t } = useI18n();
  const { login, showToast } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'' });
  const sf = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const errMap = {
      'auth/user-not-found': 'Foydalanuvchi topilmadi',
      'auth/wrong-password': "Parol noto'g'ri",
      'auth/email-already-in-use': "Bu email allaqachon ro'yxatdan o'tgan",
      'auth/weak-password': 'Parol kamida 6 ta belgi',
      'auth/invalid-credential': "Email yoki parol noto'g'ri",
      'auth/popup-closed-by-user': 'Oyna yopildi',
    };
    try {
      if (mode === 'login') {
        await authService.loginWithEmail(form.email, form.password);
      } else if (mode === 'register') {
        await authService.registerWithEmail(form.email, form.password, form.name, 'user');
      } else if (mode === 'store') {
        await authService.registerWithEmail(form.email, form.password, form.name, 'store_owner');
      }
      showToast("Xush kelibsiz! 🎉", 'success');
      navigate(mode === 'store' ? '/dashboard' : '/');
    } catch(err) {
      showToast(errMap[err.code] || err.message, 'error');
    }
    setLoading(false);
  };

  const MODES = [{k:'login',l:t('auth.loginBtn')},{k:'register',l:t('auth.registerBtn')},{k:'store',l:"🏪 Do'kon"}];

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#f0fdf4,#fafafa,#fefce8)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div style={{ width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:6, color:'#6b7280', textDecoration:'none', fontSize:'.85rem', fontWeight:600, marginBottom:20 }}>
            <ArrowLeft size={15}/>Bosh sahifaga
          </Link>
          <div style={{ width:56, height:56, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', boxShadow:'0 4px 20px rgba(22,163,74,.3)' }}>
            <Baby color="white" size={28}/>
          </div>
          <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.5rem' }}>
            <span style={{ color:'#16a34a' }}>Kasha</span><span style={{ color:'#1a1a1a' }}> Bormi?</span>
          </div>
        </div>

        <div style={{ background:'white', borderRadius:24, padding:32, boxShadow:'0 8px 40px rgba(0,0,0,.08)', border:'1px solid #f3f4f6' }}>
          {/* Mode tabs */}
          <div style={{ display:'flex', background:'#f3f4f6', borderRadius:14, padding:4, marginBottom:24 }}>
            {MODES.map(m => (
              <button key={m.k} onClick={() => setMode(m.k)} style={{ flex:1, padding:'9px 6px', borderRadius:11, border:'none', cursor:'pointer', fontWeight:700, fontSize:'.8rem', fontFamily:'Nunito,sans-serif', transition:'all .2s', background:mode===m.k?'white':'transparent', color:mode===m.k?'#16a34a':'#6b7280', boxShadow:mode===m.k?'0 2px 8px rgba(0,0,0,.08)':'none' }}>{m.l}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {(mode==='register'||mode==='store') && (
              <div><label style={{ display:'block', fontSize:'.75rem', fontWeight:800, color:'#4b5563', marginBottom:6, textTransform:'uppercase', letterSpacing:'.3px' }}>{mode==='store'?"Do'kon nomi":t('auth.name')}</label>
                <Input required value={form.name} onChange={e=>sf('name',e.target.value)} placeholder={mode==='store'?"Baby Dono Market":"Kamola Yusupova"} /></div>
            )}
            <div><label style={{ display:'block', fontSize:'.75rem', fontWeight:800, color:'#4b5563', marginBottom:6, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('auth.email')}</label>
              <Input type="email" required value={form.email} onChange={e=>sf('email',e.target.value)} placeholder="email@example.com"/></div>
            {mode==='store' && (
              <div><label style={{ display:'block', fontSize:'.75rem', fontWeight:800, color:'#4b5563', marginBottom:6, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('auth.phone')}</label>
                <Input type="tel" value={form.phone} onChange={e=>sf('phone',e.target.value)} placeholder="+998 90 123 45 67"/></div>
            )}
            <div>
              <label style={{ display:'block', fontSize:'.75rem', fontWeight:800, color:'#4b5563', marginBottom:6, textTransform:'uppercase', letterSpacing:'.3px' }}>{t('auth.password')}</label>
              <div style={{ position:'relative' }}>
                <Input type={showPass?'text':'password'} required value={form.password} onChange={e=>sf('password',e.target.value)} placeholder="••••••••" style={{ paddingRight:44 }}/>
                <button type="button" onClick={()=>setShowPass(p=>!p)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#9ca3af' }}>
                  {showPass?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            {mode==='login' && <div style={{ textAlign:'right' }}><Link to="#" style={{ fontSize:'.8rem', color:'#16a34a', fontWeight:600, textDecoration:'none' }}>{t('auth.forgot')}</Link></div>}
            <button type="submit" disabled={loading} style={{ padding:'13px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', borderRadius:12, fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1rem', cursor:loading?'not-allowed':'pointer', opacity:loading?.7:1, transition:'all .2s' }}>
              {loading ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}><span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin .7s linear infinite' }}/>{t('common.loading')}</span>
                : mode==='login'?t('auth.loginBtn'):mode==='register'?t('auth.registerBtn'):"Ro'yxatdan o'tish"}
            </button>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}><div style={{ flex:1, height:1, background:'#f3f4f6' }}/><span style={{ fontSize:'.8rem', color:'#9ca3af' }}>yoki</span><div style={{ flex:1, height:1, background:'#f3f4f6' }}/></div>
            <button type="button" style={{ padding:'12px', border:'1.5px solid #e5e7eb', borderRadius:12, background:'white', fontFamily:'Nunito Sans,sans-serif', fontWeight:600, fontSize:'.875rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:10, transition:'all .2s', color:'#374151' }}
              onMouseEnter={e=>e.currentTarget.style.borderColor='#d1d5db'} onMouseLeave={e=>e.currentTarget.style.borderColor='#e5e7eb'}
              onClick={async () => {
                setLoading(true);
                try {
                  await authService.loginWithGoogle();
                  showToast("Xush kelibsiz! 🎉", 'success');
                  navigate('/');
                } catch(err) { showToast(err.message, 'error'); }
                setLoading(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              {t('auth.google')}
            </button>
          </form>
        </div>
        <p style={{ textAlign:'center', fontSize:'.875rem', color:'#6b7280', marginTop:16 }}>
          {mode==='login'?t('auth.noAccount'):t('auth.hasAccount')}{' '}
          <button onClick={()=>setMode(m=>m==='login'?'register':'login')} style={{ background:'none', border:'none', color:'#16a34a', fontWeight:700, cursor:'pointer', fontFamily:'Nunito Sans,sans-serif', fontSize:'inherit' }}>
            {mode==='login'?t('auth.registerBtn'):t('auth.loginBtn')}
          </button>
        </p>
      </div>
    </div>
  );
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
const MOCK_STATS = { total_products:45, in_stock:38, out_of_stock:7, pending_orders:3, today_orders:8, total_revenue:12500000, today_revenue:890000, avg_rating:4.7 };
const MOCK_PRODUCTS = [
  { id:'1', name:'Nestle Kasha 6+', price:18000, stock:24, available:true, promo:true },
  { id:'2', name:'Hipp Organik Pyure', price:32000, stock:3, available:true, promo:false },
  { id:'3', name:'Fruto Nyanya Sharbat', price:12000, stock:0, available:false, promo:false },
  { id:'4', name:'Heinz Kasha', price:22000, stock:15, available:true, promo:false },
];
const MOCK_ORDERS = [
  { id:'ORD001', customer:'Malika X.', items:2, total:50000, status:'pending',   time:'10 daq oldin' },
  { id:'ORD002', customer:'Bobur T.',  items:1, total:32000, status:'confirmed', time:'25 daq oldin' },
  { id:'ORD003', customer:'Zulfiya R.',items:3, total:76000, status:'delivered', time:'1 soat oldin' },
];

export function DashboardPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('overview');
  const [showAdd, setShowAdd] = useState(false);

  const TABS = [
    { k:'overview', l:'Umumiy',           ic:<TrendingUp size={16}/> },
    { k:'products', l:t('dashboard.products'), ic:<Package size={16}/> },
    { k:'orders',   l:t('dashboard.orders'),   ic:<ShoppingBag size={16}/> },
    { k:'settings', l:t('dashboard.settings'), ic:<Settings size={16}/> },
  ];

  const orderBadge = (s) => ({
    pending:   { bg:'#fef9c3', color:'#854d0e', label:'⏳ Kutilmoqda' },
    confirmed: { bg:'#dbeafe', color:'#1e40af', label:'✅ Tasdiqlandi' },
    delivered: { bg:'#dcfce7', color:'#166534', label:'🎉 Yetkazildi' },
  }[s] || { bg:'#f3f4f6', color:'#374151', label:s });

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 20px' }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
          <div>
            <h1 style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.6rem', marginBottom:2 }}>🏪 {t('dashboard.title')}</h1>
            <p style={{ color:'#6b7280', fontSize:'.875rem' }}>Baby Dono Market</p>
          </div>
          <button onClick={() => setShowAdd(true)} style={{ display:'flex', alignItems:'center', gap:6, background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', padding:'10px 20px', borderRadius:12, fontWeight:700, fontSize:'.875rem', cursor:'pointer', fontFamily:'Nunito,sans-serif', boxShadow:'0 4px 12px rgba(22,163,74,.3)' }}>
            <Plus size={17}/>{t('dashboard.addProduct')}
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, background:'white', borderRadius:16, padding:6, border:'1px solid #f3f4f6', boxShadow:'0 2px 8px rgba(0,0,0,.04)', marginBottom:24, overflowX:'auto' }}>
          {TABS.map(tb => (
            <button key={tb.k} onClick={()=>setTab(tb.k)} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:12, border:'none', cursor:'pointer', fontWeight:700, fontSize:'.85rem', fontFamily:'Nunito,sans-serif', transition:'all .2s', whiteSpace:'nowrap', background:tab===tb.k?'#16a34a':'transparent', color:tab===tb.k?'white':'#6b7280', boxShadow:tab===tb.k?'0 4px 12px rgba(22,163,74,.25)':'none' }}>
              {tb.ic}{tb.l}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab==='overview' && (
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
              {[
                { l:t('dashboard.totalProducts'), v:MOCK_STATS.total_products, e:'📦', c:'#2563eb', bg:'#eff6ff' },
                { l:t('dashboard.inStock'),       v:MOCK_STATS.in_stock,       e:'✅', c:'#16a34a', bg:'#f0fdf4' },
                { l:t('dashboard.outOfStock'),    v:MOCK_STATS.out_of_stock,   e:'❌', c:'#dc2626', bg:'#fef2f2' },
                { l:t('dashboard.pendingOrders'), v:MOCK_STATS.pending_orders, e:'⏳', c:'#d97706', bg:'#fffbeb' },
              ].map(s => (
                <div key={s.l} style={{ background:s.bg, borderRadius:16, padding:'18px', border:'1px solid rgba(0,0,0,.05)' }}>
                  <div style={{ fontSize:'1.4rem', marginBottom:8 }}>{s.e}</div>
                  <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.8rem', color:s.c }}>{s.v}</div>
                  <div style={{ fontSize:'.75rem', color:'#6b7280', marginTop:4 }}>{s.l}</div>
                </div>
              ))}
            </div>
            {/* Revenue */}
            <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
              <div style={{ background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:20, padding:'24px' }}>
                <div style={{ color:'rgba(255,255,255,.7)', fontSize:'.85rem', marginBottom:10 }}>{t('dashboard.revenue')}</div>
                <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'2rem', color:'white', marginBottom:6 }}>{formatPrice(MOCK_STATS.total_revenue)}</div>
                <div style={{ display:'inline-flex', alignItems:'center', background:'rgba(255,255,255,.2)', borderRadius:20, padding:'3px 10px', fontSize:'.75rem', color:'white', fontWeight:700 }}>+12.5% o'tgan oyga nisbatan</div>
                <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,.2)' }}>
                  <div style={{ color:'rgba(255,255,255,.6)', fontSize:'.75rem', marginBottom:4 }}>{t('dashboard.todayRevenue')}</div>
                  <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.3rem', color:'white' }}>{formatPrice(MOCK_STATS.today_revenue)}</div>
                </div>
              </div>
              <div style={{ background:'white', borderRadius:20, padding:'24px', border:'1px solid #f3f4f6' }}>
                <div style={{ color:'#6b7280', fontSize:'.85rem', marginBottom:10 }}>{t('dashboard.avgRating')}</div>
                <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'2.5rem', color:'#1a1a1a', marginBottom:6 }}>{MOCK_STATS.avg_rating}</div>
                <Stars rating={MOCK_STATS.avg_rating} />
                <div style={{ fontSize:'.75rem', color:'#9ca3af', marginTop:8 }}>42 ta sharh asosida</div>
              </div>
            </div>
            {/* Recent orders */}
            <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'hidden' }}>
              <div style={{ padding:'16px 20px', borderBottom:'1px solid #f9fafb', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ fontFamily:'Nunito,sans-serif', fontWeight:800 }}>So'nggi buyurtmalar</span>
                <button onClick={()=>setTab('orders')} style={{ background:'none', border:'none', color:'#16a34a', fontSize:'.85rem', fontWeight:700, cursor:'pointer' }}>Barchasi →</button>
              </div>
              {MOCK_ORDERS.map(o => {
                const b = orderBadge(o.status);
                return (
                  <div key={o.id} style={{ padding:'14px 20px', borderBottom:'1px solid #f9fafb', display:'flex', alignItems:'center', justifyContent:'space-between', transition:'background .2s' }} onMouseEnter={e=>e.currentTarget.style.background='#f9fafb'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ width:40, height:40, background:'#f0fdf4', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}><ShoppingBag size={18} color="#16a34a"/></div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:'.875rem' }}>{o.customer}</div>
                        <div style={{ fontSize:'.75rem', color:'#9ca3af' }}>{o.items} mahsulot · {o.time}</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ fontWeight:800, fontSize:'.9rem' }}>{formatPrice(o.total)}</span>
                      <span style={{ padding:'4px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:b.bg, color:b.color }}>{b.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Products tab */}
        {tab==='products' && (
          <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'hidden' }}>
            <div style={{ padding:'16px 20px', borderBottom:'1px solid #f9fafb', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontFamily:'Nunito,sans-serif', fontWeight:800 }}>Mahsulotlar</span>
              <button onClick={()=>setShowAdd(true)} style={{ display:'flex', alignItems:'center', gap:5, background:'#16a34a', color:'white', border:'none', padding:'8px 14px', borderRadius:10, fontWeight:700, fontSize:'.8rem', cursor:'pointer', fontFamily:'Nunito,sans-serif' }}><Plus size={14}/>{t('dashboard.addProduct')}</button>
            </div>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'.875rem' }}>
                <thead><tr style={{ background:'#f9fafb' }}>
                  {['Mahsulot','Narx','Ombor','Holat','Amallar'].map(h => <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontWeight:700, color:'#6b7280', fontSize:'.78rem', textTransform:'uppercase', letterSpacing:'.3px' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {MOCK_PRODUCTS.map(p => (
                    <tr key={p.id} style={{ borderTop:'1px solid #f9fafb', transition:'background .2s' }} onMouseEnter={e=>e.currentTarget.style.background='#f9fafb'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div style={{ width:40, height:40, background:'linear-gradient(135deg,#f0fdf4,#fefce8)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem' }}>🍼</div>
                          <span style={{ fontWeight:600 }}>{p.name}</span>
                        </div>
                      </td>
                      <td style={{ padding:'14px 16px', fontWeight:700 }}>{formatPrice(p.price)}</td>
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <div style={{ width:8, height:8, borderRadius:'50%', background: p.stock===0?'#ef4444':p.stock<=5?'#f97316':'#16a34a' }}/>
                          <span style={{ fontSize:'.8rem', fontWeight:700, color: p.stock===0?'#ef4444':p.stock<=5?'#f97316':'#16a34a' }}>
                            {p.stock===0?'Tugagan':`${p.stock} dona`}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:p.available?'#dcfce7':'#fef2f2', color:p.available?'#166534':'#991b1b' }}>
                          {p.available?'Mavjud':'Tugagan'}
                        </span>
                      </td>
                      <td style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', gap:6 }}>
                          <button style={{ padding:8, borderRadius:8, border:'none', background:'#eff6ff', color:'#2563eb', cursor:'pointer' }}><Edit3 size={14}/></button>
                          <button style={{ padding:8, borderRadius:8, border:'none', background:'#fef2f2', color:'#dc2626', cursor:'pointer' }}><Trash2 size={14}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders tab */}
        {tab==='orders' && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {MOCK_ORDERS.map(o => {
              const b = orderBadge(o.status);
              return (
                <div key={o.id} style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', padding:'18px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:48, height:48, background:'#f0fdf4', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center' }}><ShoppingBag size={22} color="#16a34a"/></div>
                    <div>
                      <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:800 }}>#{o.id}</div>
                      <div style={{ fontSize:'.8rem', color:'#6b7280' }}>{o.customer} · {o.items} mahsulot · {o.time}</div>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <span style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.1rem' }}>{formatPrice(o.total)}</span>
                    <span style={{ padding:'6px 14px', borderRadius:20, fontSize:'.78rem', fontWeight:700, background:b.bg, color:b.color }}>{b.label}</span>
                    {o.status==='pending' && <button style={{ padding:'8px 14px', background:'#16a34a', color:'white', border:'none', borderRadius:10, fontWeight:700, fontSize:'.8rem', cursor:'pointer', fontFamily:'Nunito,sans-serif' }}>Tasdiqlash</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Settings */}
        {tab==='settings' && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:16 }}>
            {[
              { title:"Do'kon ma'lumotlari", icon:'🏪', desc:'Ism, manzil, ish vaqti' },
              { title:'Yetkazib berish', icon:'🚚', desc:'Zonalar va narxlar' },
              { title:'Telegram bot', icon:'🤖', desc:'Bildirishnoma sozlamalari' },
              { title:'Obuna', icon:'💎', desc:"Tarif va to'lov" },
            ].map(s => (
              <button key={s.title} style={{ display:'flex', gap:14, padding:'20px', background:'white', border:'1.5px solid #f3f4f6', borderRadius:16, cursor:'pointer', textAlign:'left', transition:'all .2s', fontFamily:'inherit' }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.boxShadow='0 4px 16px rgba(22,163,74,.1)'; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor='#f3f4f6'; e.currentTarget.style.boxShadow=''; }}
              >
                <span style={{ fontSize:'2rem' }}>{s.icon}</span>
                <div>
                  <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:700, marginBottom:4 }}>{s.title}</div>
                  <div style={{ fontSize:'.8rem', color:'#6b7280' }}>{s.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Add product modal */}
      {showAdd && (
        <Modal title={t('dashboard.addProduct')} onClose={()=>setShowAdd(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <FormGroup label="Mahsulot nomi"><Input placeholder="Nestle Kasha 6+ oy"/></FormGroup>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <FormGroup label="Narx (so'm)"><Input type="number" placeholder="18000"/></FormGroup>
              <FormGroup label="Ombor (dona)"><Input type="number" placeholder="50"/></FormGroup>
            </div>
            <div style={{ display:'flex', gap:10, paddingTop:8 }}>
              <Btn variant="secondary" full onClick={()=>setShowAdd(false)}>{t('common.cancel')}</Btn>
              <Btn full>{t('common.save')}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id:'1', name:'Alisher Toshev', email:'alisher@test.com', role:'user',        xp:250 },
  { id:'2', name:'Malika Rahimova', email:'malika@store.com', role:'store_owner', xp:0   },
  { id:'3', name:'Admin User',      email:'admin@kb.uz',      role:'admin',       xp:0   },
];
const MOCK_STORES = [
  { id:'1', name:'Baby Dono Market', city:'Toshkent', products:45, status:'verified',  plan:'premium' },
  { id:'2', name:'Kichkintoy Shop',  city:'Samarqand',products:18, status:'pending',   plan:'free'    },
  { id:'3', name:'Mama va Bola',     city:'Toshkent', products:32, status:'verified',  plan:'basic'   },
];

export function AdminPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('dashboard');

  const TABS = [
    { k:'dashboard', l:'Dashboard',         ic:<LayoutDashboard size={15}/> },
    { k:'stores',    l:t('admin.stores'),   ic:<ShoppingBag size={15}/> },
    { k:'users',     l:t('admin.users'),    ic:<Users size={15}/> },
    { k:'ads',       l:'Reklamalar',        ic:<Bell size={15}/> },
  ];

  const statusBadge = { verified:'#16a34a', pending:'#d97706', rejected:'#dc2626', suspended:'#6b7280' };
  const planBadge   = { free:'#6b7280', basic:'#2563eb', premium:'#9333ea', enterprise:'#d97706' };

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
          <div style={{ width:44, height:44, background:'linear-gradient(135deg,#eab308,#16a34a)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}><Shield color="white" size={22}/></div>
          <div>
            <h1 style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.5rem', marginBottom:2 }}>{t('admin.title')}</h1>
            <p style={{ fontSize:'.8rem', color:'#6b7280', margin:0 }}>Kasha Bormi? platforma boshqaruvi</p>
          </div>
        </div>

        <div style={{ display:'flex', gap:4, background:'white', borderRadius:16, padding:6, border:'1px solid #f3f4f6', marginBottom:24, overflowX:'auto' }}>
          {TABS.map(tb => (
            <button key={tb.k} onClick={()=>setTab(tb.k)} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:12, border:'none', cursor:'pointer', fontWeight:700, fontSize:'.85rem', fontFamily:'Nunito,sans-serif', transition:'all .2s', whiteSpace:'nowrap', background:tab===tb.k?'#16a34a':'transparent', color:tab===tb.k?'white':'#6b7280' }}>
              {tb.ic}{tb.l}
            </button>
          ))}
        </div>

        {tab==='dashboard' && (
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
              {[
                { l:'Foydalanuvchilar', v:MOCK_USERS.length,  e:'👥', c:'#2563eb', bg:'#eff6ff' },
                { l:"Do'konlar",        v:MOCK_STORES.length, e:'🏪', c:'#16a34a', bg:'#f0fdf4' },
                { l:'Kutilmoqda',       v:1,                  e:'⏳', c:'#d97706', bg:'#fffbeb' },
                { l:'Daromad (oy)',     v:'1.2M',             e:'💰', c:'#9333ea', bg:'#faf5ff' },
              ].map(s => (
                <div key={s.l} style={{ background:s.bg, borderRadius:16, padding:'18px', border:'1px solid rgba(0,0,0,.04)' }}>
                  <div style={{ fontSize:'1.4rem', marginBottom:8 }}>{s.e}</div>
                  <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.8rem', color:s.c }}>{s.v}</div>
                  <div style={{ fontSize:'.75rem', color:'#6b7280', marginTop:4 }}>{s.l}</div>
                </div>
              ))}
            </div>
            {/* Recent stores */}
            <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'hidden' }}>
              <div style={{ padding:'16px 20px', borderBottom:'1px solid #f9fafb', fontFamily:'Nunito,sans-serif', fontWeight:800 }}>So'nggi do'konlar</div>
              {MOCK_STORES.map(s => (
                <div key={s.id} style={{ padding:'12px 20px', borderBottom:'1px solid #f9fafb', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:'.875rem' }}>{s.name}</div>
                    <div style={{ fontSize:'.75rem', color:'#6b7280' }}>{s.city} · {s.products} mahsulot</div>
                  </div>
                  <div style={{ display:'flex', gap:6 }}>
                    <span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:`${statusBadge[s.status]}20`, color:statusBadge[s.status] }}>
                      {s.status==='verified'?'✓ Tasdiqlangan':s.status==='pending'?'⏳ Kutilmoqda':'Rad etilgan'}
                    </span>
                    <span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:`${planBadge[s.plan]}20`, color:planBadge[s.plan] }}>
                      {s.plan}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==='stores' && (
          <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'.875rem' }}>
              <thead><tr style={{ background:'#f9fafb' }}>
                {["Do'kon",'Shahar','Mahsulotlar','Holat','Tarif','Amallar'].map(h => <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontWeight:700, color:'#6b7280', fontSize:'.75rem', textTransform:'uppercase', letterSpacing:'.3px', whiteSpace:'nowrap' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {MOCK_STORES.map(s => (
                  <tr key={s.id} style={{ borderTop:'1px solid #f9fafb' }} onMouseEnter={e=>e.currentTarget.style.background='#f9fafb'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                    <td style={{ padding:'14px 16px', fontWeight:700 }}>{s.name}</td>
                    <td style={{ padding:'14px 16px', color:'#6b7280' }}>{s.city}</td>
                    <td style={{ padding:'14px 16px' }}>{s.products}</td>
                    <td style={{ padding:'14px 16px' }}><span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:`${statusBadge[s.status]}15`, color:statusBadge[s.status] }}>{s.status==='verified'?'Tasdiqlangan':s.status==='pending'?'Kutilmoqda':'Rad etilgan'}</span></td>
                    <td style={{ padding:'14px 16px' }}><span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background:`${planBadge[s.plan]}15`, color:planBadge[s.plan] }}>{s.plan}</span></td>
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        {s.status==='pending' && <button style={{ padding:'6px 12px', background:'#dcfce7', color:'#166534', border:'none', borderRadius:8, fontWeight:700, fontSize:'.75rem', cursor:'pointer' }}>✓ Tasdiqlash</button>}
                        <button style={{ padding:'6px 12px', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:8, fontWeight:700, fontSize:'.75rem', cursor:'pointer' }}>Bloklash</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==='users' && (
          <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'.875rem' }}>
              <thead><tr style={{ background:'#f9fafb' }}>
                {['Foydalanuvchi','Email','Rol','XP','Amallar'].map(h => <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontWeight:700, color:'#6b7280', fontSize:'.75rem', textTransform:'uppercase', letterSpacing:'.3px' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {MOCK_USERS.map(u => (
                  <tr key={u.id} style={{ borderTop:'1px solid #f9fafb' }} onMouseEnter={e=>e.currentTarget.style.background='#f9fafb'} onMouseLeave={e=>e.currentTarget.style.background=''}>
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'.85rem', fontFamily:'Nunito,sans-serif' }}>{u.name[0]}</div>
                        <span style={{ fontWeight:600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 16px', color:'#6b7280', fontSize:'.8rem' }}>{u.email}</td>
                    <td style={{ padding:'14px 16px' }}>
                      <span style={{ padding:'3px 10px', borderRadius:20, fontSize:'.72rem', fontWeight:700, background: u.role==='admin'?'#fef9c3':u.role==='store_owner'?'#eff6ff':'#f0fdf4', color: u.role==='admin'?'#854d0e':u.role==='store_owner'?'#1d4ed8':'#166534' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding:'14px 16px', fontWeight:700, color:'#eab308' }}>{u.xp}</td>
                    <td style={{ padding:'14px 16px' }}>
                      <button style={{ padding:'6px 12px', background:'#fef2f2', color:'#dc2626', border:'none', borderRadius:8, fontWeight:700, fontSize:'.75rem', cursor:'pointer' }}>Bloklash</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==='ads' && (
          <EmptyState icon="📢" title="Banner reklama" sub="Premium tarifda mavjud. Tez orada qo'shiladi." />
        )}
      </div>
    </div>
  );
}

// ─── STORES PAGE ──────────────────────────────────────────────────────────────
const MOCK_STORES_DATA = [
  { id:'1', name:'Baby Dono Market', slug:'baby-dono', address:'Chilonzor, 3-kvartal', city:'Toshkent', lat:41.29, lng:69.24, phone:'+998901234567', telegram_username:'babydono', has_delivery:true, delivery_min_price:15000, status:'verified', rating:4.8, review_count:42, working_hours:{ mon:{open:'09:00',close:'21:00'}, tue:{open:'09:00',close:'21:00'}, wed:{open:'09:00',close:'21:00'}, thu:{open:'09:00',close:'21:00'}, fri:{open:'09:00',close:'21:00'}, sat:{open:'10:00',close:'20:00'} } },
  { id:'2', name:'Kichkintoy Shop',  slug:'kichkintoy', address:'Yunusobod, 7-mavze', city:'Toshkent', lat:41.36, lng:69.28, phone:'+998909876543', telegram_username:'kichkintoy', has_delivery:false, status:'verified', rating:4.5, review_count:18, working_hours:{ mon:{open:'10:00',close:'20:00'}, tue:{open:'10:00',close:'20:00'}, wed:{open:'10:00',close:'20:00'}, thu:{open:'10:00',close:'20:00'}, fri:{open:'10:00',close:'20:00'} } },
  { id:'3', name:"Mama va Bola",     slug:'mama-bola', address:'Sergeli tumani', city:'Toshkent', lat:41.25, lng:69.19, phone:'+998912345678', has_delivery:true, delivery_min_price:20000, status:'verified', rating:4.6, review_count:29 },
];

export function StoresPage() {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [onlyDelivery, setOnlyDelivery] = useState(false);

  const filtered = MOCK_STORES_DATA.filter(s =>
    (!search || s.name.toLowerCase().includes(search.toLowerCase()) || s.address.toLowerCase().includes(search.toLowerCase())) &&
    (!onlyDelivery || s.has_delivery)
  );

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px' }}>
        <h1 style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.8rem', marginBottom:20 }}>🏪 {t('store.title')}</h1>
        <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:240, display:'flex', alignItems:'center', gap:10, background:'white', border:'1.5px solid #e5e7eb', borderRadius:12, padding:'10px 16px' }}>
            <Search size={15} color="#9ca3af" style={{ flexShrink:0 }}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Do'kon yoki manzil..." style={{ flex:1, background:'none', border:'none', outline:'none', fontSize:'.9rem', color:'#1a1a1a', fontFamily:'Nunito Sans,sans-serif' }}/>
          </div>
          <button onClick={()=>setOnlyDelivery(p=>!p)} style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 18px', border:`1.5px solid ${onlyDelivery?'#16a34a':'#e5e7eb'}`, borderRadius:12, background:onlyDelivery?'#16a34a':'white', color:onlyDelivery?'white':'#374151', fontWeight:700, fontSize:'.875rem', cursor:'pointer', transition:'all .2s', fontFamily:'Nunito,sans-serif' }}>
            <Truck size={15}/>Yetkazib berish
          </button>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:16 }}>
          {filtered.map(s => <StoreCard key={s.id} store={s} />)}
        </div>
        {filtered.length === 0 && <EmptyState icon="🏪" title="Do'kon topilmadi" sub="Qidiruvni o'zgartiring"/>}
      </div>
    </div>
  );
}

// ─── SUBSCRIPTION PAGE ────────────────────────────────────────────────────────
const PLANS = [
  { key:'free',       price:0,       icon:'⚡', color:'#6b7280', bg:'#f9fafb', features:['20 ta mahsulot','Asosiy profil',"Qidiruvda ko'rinish"] },
  { key:'basic',      price:99000,   icon:'🌱', color:'#16a34a', bg:'#f0fdf4', features:['100 ta mahsulot','Yetkazib berish',"Aksiya qo'yish",'Telegram bildirishnoma'] },
  { key:'premium',    price:249000,  icon:'👑', color:'#9333ea', bg:'#faf5ff', features:['500 ta mahsulot','Barcha Basic','Analytics','Banner reklama','Top qidiruv'], popular:true },
  { key:'enterprise', price:499000,  icon:'🏢', color:'#d97706', bg:'#fffbeb', features:['Cheksiz mahsulotlar','Barcha Premium','Maxsus menejer','API integratsiya'] },
];

export function SubscriptionPage() {
  const { t } = useI18n();
  const [yearly, setYearly] = useState(false);

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'48px 20px' }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <h1 style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'clamp(1.6rem,4vw,2.4rem)', marginBottom:10 }}>💎 {t('subscription.title')}</h1>
          <p style={{ color:'#6b7280', fontSize:'1rem', maxWidth:440, margin:'0 auto 24px' }}>{t('subscription.sub')}</p>
          <div style={{ display:'inline-flex', background:'#f3f4f6', borderRadius:20, padding:4 }}>
            {[['Oylik',false],['Yillik (-20%)',true]].map(([l,v]) => (
              <button key={l} onClick={()=>setYearly(v)} style={{ padding:'8px 20px', borderRadius:16, border:'none', cursor:'pointer', fontWeight:700, fontSize:'.875rem', fontFamily:'Nunito,sans-serif', transition:'all .2s', background:yearly===v?'white':'transparent', color:yearly===v?'#16a34a':'#6b7280', boxShadow:yearly===v?'0 2px 8px rgba(0,0,0,.08)':'none' }}>{l}</button>
            ))}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
          {PLANS.map(p => {
            const price = yearly ? Math.round(p.price*.8) : p.price;
            return (
              <div key={p.key} style={{ position:'relative', background:p.bg, border:`2px solid ${p.popular?p.color:'#e5e7eb'}`, borderRadius:20, padding:24, display:'flex', flexDirection:'column', transition:'all .2s', transform:p.popular?'scale(1.03)':'', boxShadow:p.popular?`0 8px 32px ${p.color}25`:'' }}>
                {p.popular && <div style={{ position:'absolute', top:-14, left:'50%', transform:'translateX(-50%)', background:'linear-gradient(135deg,#9333ea,#7c3aed)', color:'white', fontSize:'.72rem', fontWeight:800, padding:'5px 14px', borderRadius:20, whiteSpace:'nowrap', fontFamily:'Nunito,sans-serif' }}>🔥 Eng mashhur</div>}
                <div style={{ fontSize:'2rem', marginBottom:10 }}>{p.icon}</div>
                <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.1rem', color:p.color, marginBottom:12 }}>{t(`subscription.${p.key}`)}</div>
                <div style={{ marginBottom:20 }}>
                  {price===0 ? <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.8rem', color:'#1a1a1a' }}>Bepul</div> : (
                    <div><span style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.6rem', color:'#1a1a1a' }}>{formatPrice(price)}</span><span style={{ color:'#9ca3af', fontSize:'.8rem' }}>/{t('subscription.perMonth')}</span></div>
                  )}
                </div>
                <ul style={{ listStyle:'none', margin:'0 0 20px', padding:0, display:'flex', flexDirection:'column', gap:8, flex:1 }}>
                  {p.features.map(f => (
                    <li key={f} style={{ display:'flex', alignItems:'center', gap:8, fontSize:'.82rem', color:'#374151' }}>
                      <Check size={14} color="#16a34a" style={{ flexShrink:0 }}/>{f}
                    </li>
                  ))}
                </ul>
                <button style={{ padding:'12px', background:p.popular?`linear-gradient(135deg,${p.color},${p.color}dd)`:'white', color:p.popular?'white':p.color, border:`2px solid ${p.color}`, borderRadius:12, fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'.9rem', cursor:'pointer', transition:'all .2s' }}
                  onMouseEnter={e => { if(!p.popular){ e.currentTarget.style.background=p.color; e.currentTarget.style.color='white'; } }}
                  onMouseLeave={e => { if(!p.popular){ e.currentTarget.style.background='white'; e.currentTarget.style.color=p.color; } }}
                >
                  {price===0?t('subscription.startFree'):t('subscription.choose')}
                </button>
              </div>
            );
          })}
        </div>

        {/* Payment methods */}
        <div style={{ marginTop:40, background:'white', borderRadius:16, border:'1px solid #f3f4f6', padding:24, textAlign:'center' }}>
          <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:700, marginBottom:16, color:'#374151' }}>To'lov usullari</div>
          <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
            {[['C','#1d4ed8','Click'],['P','#4f46e5','Payme'],['U','#16a34a','Uzcard']].map(([l,c,n]) => (
              <div key={n} style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:36, height:36, background:c, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:900, fontSize:'.9rem', fontFamily:'Nunito,sans-serif' }}>{l}</div>
                <span style={{ fontWeight:700, color:'#374151', fontSize:'.9rem' }}>{n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
export function ProfilePage() {
  const { t } = useI18n();
  const { user, userProfile, logout } = useApp();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  if (!user) {
    return (
      <div style={{ minHeight:'100vh', background:'#fafafa' }}>
        <Navbar />
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
          <div style={{ fontSize:'4rem' }}>👤</div>
          <h2 style={{ fontFamily:'Nunito,sans-serif' }}>Kirish kerak</h2>
          <Btn onClick={() => navigate('/auth')}>Kirish</Btn>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />
      <div style={{ maxWidth:700, margin:'0 auto', padding:'32px 20px' }}>
        {/* Profile card */}
        <div style={{ background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:24, padding:'32px', marginBottom:24, position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-30, right:-30, width:150, height:150, borderRadius:'50%', background:'rgba(255,255,255,.1)' }}/>
          <div style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap', position:'relative' }}>
            <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(255,255,255,.2)', border:'3px solid rgba(255,255,255,.4)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.8rem', color:'white' }}>
              {userProfile?.full_name?.[0] || user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div style={{ flex:1 }}>
              <h2 style={{ color:'white', marginBottom:4, fontFamily:'Nunito,sans-serif' }}>{userProfile?.full_name || user?.email}</h2>
              <p style={{ color:'rgba(255,255,255,.8)', fontSize:'.875rem', margin:0 }}>{user?.email}</p>
              <div style={{ marginTop:8 }}>
                <span style={{ background:'rgba(255,255,255,.2)', color:'white', padding:'3px 12px', borderRadius:20, fontSize:'.75rem', fontWeight:700, fontFamily:'Nunito,sans-serif' }}>
                  {userProfile?.role === 'admin' ? '⚙ Admin' : userProfile?.role === 'store_owner' ? "🏪 Do'kon egasi" : '👤 Foydalanuvchi'}
                </span>
              </div>
            </div>
            <button onClick={logout} style={{ background:'rgba(255,255,255,.2)', color:'white', border:'1px solid rgba(255,255,255,.3)', padding:'8px 16px', borderRadius:12, fontWeight:700, fontSize:'.875rem', cursor:'pointer', fontFamily:'Nunito,sans-serif' }}>
              {t('nav.logout')}
            </button>
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:12 }}>
          {[
            { icon:'❤️', label:'Sevimlilar', to:'/favorites' },
            { icon:'🔔', label:'Bildirishnomalar', to:'#' },
            { icon:'🏪', label:"Do'konlar", to:'/stores' },
            { icon:'⚙️', label:'Sozlamalar', to:'#' },
          ].map(a => (
            <Link key={a.label} to={a.to} style={{ display:'flex', alignItems:'center', gap:12, padding:'16px', background:'white', border:'1.5px solid #f3f4f6', borderRadius:14, textDecoration:'none', transition:'all .2s', fontWeight:600, color:'#374151' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.background='#f0fdf4'; e.currentTarget.style.color='#16a34a'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='#f3f4f6'; e.currentTarget.style.background='white'; e.currentTarget.style.color='#374151'; }}
            >
              <span style={{ fontSize:'1.4rem' }}>{a.icon}</span>{a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
