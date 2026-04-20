import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, User, Menu, X, Bell, ShoppingBag, Baby, LayoutDashboard, Shield } from 'lucide-react';
import { useI18n, LanguageSwitcher } from '../../i18n/index.jsx';
import { useApp } from '../../contexts/AppContext.jsx';
import { Avatar } from '../ui/index.jsx';
import { cn } from '../../lib/utils.js';

export default function Navbar() {
  const { t } = useI18n();
  const { user, userProfile, isAdmin, isStoreOwner, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const active = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinks = [
    { to:'/products', label:t('nav.products'), icon:<Baby size={15}/> },
    { to:'/stores',   label:t('nav.stores'),   icon:<ShoppingBag size={15}/> },
    { to:'/search',   label:t('nav.search'),   icon:<Search size={15}/> },
    ...(isStoreOwner ? [{ to:'/dashboard', label:t('nav.dashboard'), icon:<LayoutDashboard size={15}/> }] : []),
    ...(isAdmin      ? [{ to:'/admin',     label:t('admin.title'),    icon:<Shield size={15}/> }] : []),
  ];

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchVal.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <>
      {/* Top nav */}
      <header style={{
        position:'sticky', top:0, zIndex:100, height:64,
        background:'rgba(255,255,255,.92)', backdropFilter:'blur(12px)',
        borderBottom:'1px solid #f0f0f0', boxShadow:'0 1px 12px rgba(0,0,0,.04)',
        display:'flex', alignItems:'center', padding:'0 20px', gap:12,
      }}>
        {/* Logo */}
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none', flexShrink:0, marginRight:16 }}>
          <div style={{
            width:36, height:36, borderRadius:10,
            background:'linear-gradient(135deg,#16a34a,#22c55e)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily:'Nunito,sans-serif', fontWeight:900, color:'white', fontSize:'.8rem',
            boxShadow:'0 4px 12px rgba(22,163,74,.3)',
          }}>KB</div>
          <div className="hide-mobile" style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.15rem' }}>
            <span style={{ color:'#16a34a' }}>Kasha</span>
            <span style={{ color:'#1a1a1a' }}> Bormi?</span>
          </div>
        </Link>

        {/* Desktop nav links */}
        <nav className="hide-mobile" style={{ display:'flex', gap:4 }}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              style={{
                display:'flex', alignItems:'center', gap:6, padding:'7px 12px',
                borderRadius:8, fontSize:'.875rem', fontWeight:600, textDecoration:'none',
                color: active(l.to) ? '#16a34a' : '#6b7280',
                background: active(l.to) ? '#f0fdf4' : 'transparent',
                border: active(l.to) ? '1px solid #bbf7d0' : '1px solid transparent',
                transition:'all .2s',
              }}
            >{l.icon}{l.label}</Link>
          ))}
        </nav>

        {/* Search */}
        <div className="hide-mobile" style={{ flex:1, maxWidth:340 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, background:'#f9fafb', border:'1.5px solid #e5e7eb', borderRadius:12, padding:'7px 14px', transition:'border-color .2s' }}
            onFocus={() => {}} onMouseEnter={e => e.currentTarget.style.borderColor='#16a34a'} onMouseLeave={e => e.currentTarget.style.borderColor='#e5e7eb'}
          >
            <Search size={15} color="#9ca3af" style={{ flexShrink:0 }} />
            <input
              value={searchVal} onChange={e => setSearchVal(e.target.value)} onKeyDown={handleSearch}
              placeholder={t('hero.placeholder')}
              style={{ background:'none', border:'none', outline:'none', fontSize:'.875rem', color:'#1a1a1a', width:'100%', fontFamily:'Nunito Sans,sans-serif' }}
            />
          </div>
        </div>

        {/* Right actions */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
          {/* Mobile search */}
          <button className="hide-desktop" onClick={() => navigate('/search')}
            style={{ width:38, height:38, borderRadius:10, border:'1px solid #e5e7eb', background:'white', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#6b7280' }}>
            <Search size={18} />
          </button>

          <LanguageSwitcher />

          <Link to="/favorites" className="hide-mobile" style={{ width:38, height:38, borderRadius:10, border:'1px solid #e5e7eb', background:'white', display:'flex', alignItems:'center', justifyContent:'center', color:'#6b7280', textDecoration:'none', transition:'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='#fca5a5'; e.currentTarget.style.color='#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='#e5e7eb'; e.currentTarget.style.color='#6b7280'; }}
          >
            <Heart size={18} />
          </Link>

          {user ? (
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <Link to="/profile" className="hide-mobile" style={{ display:'flex', borderRadius:'50%', border:'2px solid transparent', transition:'border-color .2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor='#16a34a'}
                onMouseLeave={e => e.currentTarget.style.borderColor='transparent'}
              >
                <Avatar user={userProfile || user} size={36} />
              </Link>
              <button onClick={logout} className="hide-mobile btn btn-outline btn-sm"
                style={{ padding:'6px 14px', fontSize:'.8rem', borderRadius:8, border:'1.5px solid #e5e7eb', background:'white', color:'#6b7280', cursor:'pointer', fontFamily:'Nunito Sans,sans-serif', fontWeight:600, transition:'all .2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='#ef4444'; e.currentTarget.style.color='#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='#e5e7eb'; e.currentTarget.style.color='#6b7280'; }}
              >
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <div className="hide-mobile" style={{ display:'flex', gap:8 }}>
              <Link to="/auth" style={{ padding:'7px 16px', background:'#f0fdf4', border:'1.5px solid #bbf7d0', color:'#15803d', borderRadius:10, fontSize:'.875rem', fontWeight:700, textDecoration:'none', transition:'all .2s' }}>
                {t('nav.login')}
              </Link>
              <Link to="/auth?mode=register" style={{ padding:'7px 16px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', borderRadius:10, fontSize:'.875rem', fontWeight:700, textDecoration:'none', boxShadow:'0 2px 8px rgba(22,163,74,.25)' }}>
                {t('nav.register')}
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hide-desktop" onClick={() => setDrawerOpen(true)}
            style={{ width:38, height:38, borderRadius:10, border:'1px solid #e5e7eb', background:'white', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#374151' }}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div style={{ position:'fixed', inset:0, zIndex:200, display:'flex' }}>
          <div style={{ flex:1, background:'rgba(0,0,0,.4)' }} onClick={() => setDrawerOpen(false)} />
          <div className="animate-scale-in" style={{ width:280, background:'white', height:'100%', overflowY:'auto', padding:24, boxShadow:'-4px 0 24px rgba(0,0,0,.12)', display:'flex', flexDirection:'column' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
              <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.1rem' }}>
                <span style={{ color:'#16a34a' }}>Kasha</span> Bormi?
              </div>
              <button onClick={() => setDrawerOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#6b7280' }}><X size={22} /></button>
            </div>

            <nav style={{ display:'flex', flexDirection:'column', gap:4, flex:1 }}>
              {[
                { to:'/', label:t('nav.home'), icon:<Baby size={18}/> },
                ...navLinks,
                { to:'/favorites', label:t('nav.favorites'), icon:<Heart size={18}/> },
              ].map(l => (
                <Link key={l.to} to={l.to} onClick={() => setDrawerOpen(false)}
                  style={{
                    display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
                    borderRadius:12, textDecoration:'none', fontWeight:600, fontSize:'.9rem',
                    color: active(l.to) ? '#16a34a' : '#374151',
                    background: active(l.to) ? '#f0fdf4' : 'transparent',
                    transition:'all .2s',
                  }}
                >{l.icon}{l.label}</Link>
              ))}
            </nav>

            <div style={{ paddingTop:16, borderTop:'1px solid #f3f4f6' }}>
              {user ? (
                <button onClick={() => { logout(); setDrawerOpen(false); }}
                  style={{ width:'100%', padding:'12px', background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', borderRadius:12, fontWeight:700, cursor:'pointer', fontFamily:'Nunito Sans,sans-serif' }}
                >
                  {t('nav.logout')}
                </button>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  <Link to="/auth" onClick={() => setDrawerOpen(false)}
                    style={{ display:'block', textAlign:'center', padding:'12px', background:'#f0fdf4', border:'1.5px solid #bbf7d0', color:'#15803d', borderRadius:12, fontWeight:700, textDecoration:'none' }}
                  >{t('nav.login')}</Link>
                  <Link to="/auth?mode=register" onClick={() => setDrawerOpen(false)}
                    style={{ display:'block', textAlign:'center', padding:'12px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', borderRadius:12, fontWeight:700, textDecoration:'none' }}
                  >{t('nav.register')}</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="bottom-nav hide-desktop">
        {[
          { to:'/',        icon:<Baby size={22}/>,         label:t('nav.home') },
          { to:'/search',  icon:<Search size={22}/>,       label:t('nav.search') },
          { to:'/stores',  icon:<ShoppingBag size={22}/>,  label:t('nav.stores') },
          { to:'/favorites',icon:<Heart size={22}/>,       label:t('nav.favorites') },
          { to:'/profile', icon:<User size={22}/>,         label:t('nav.profile') },
        ].map(item => (
          <Link key={item.to} to={item.to}
            style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:2,
              padding:'6px 12px', borderRadius:10, textDecoration:'none', transition:'all .2s',
              color: location.pathname === item.to ? '#16a34a' : '#9ca3af',
            }}
          >
            {item.icon}
            <span style={{ fontSize:'0.65rem', fontWeight:600 }}>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
