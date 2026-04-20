import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronRight, Sparkles, Zap, MapPin, Baby, ShieldCheck, Truck } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import Navbar from '../components/layout/Navbar.jsx';

const CATS = [
  { slug:'kasha',   emoji:'🥣', grad:'from-yellow-50 to-orange-50', border:'border-orange-100' },
  { slug:'puree',   emoji:'🥕', grad:'from-orange-50 to-red-50',    border:'border-red-100' },
  { slug:'milk',    emoji:'🍼', grad:'from-blue-50 to-cyan-50',     border:'border-blue-100' },
  { slug:'juice',   emoji:'🧃', grad:'from-green-50 to-lime-50',    border:'border-green-100' },
  { slug:'formula', emoji:'🫙', grad:'from-purple-50 to-pink-50',   border:'border-purple-100' },
  { slug:'snack',   emoji:'🍪', grad:'from-amber-50 to-yellow-50',  border:'border-amber-100' },
  { slug:'yogurt',  emoji:'🍦', grad:'from-pink-50 to-rose-50',     border:'border-pink-100' },
  { slug:'soup',    emoji:'🍲', grad:'from-red-50 to-orange-50',    border:'border-red-100' },
];

const AGE_FILTERS = [
  { m:4,  label:'4+ oy',   emoji:'👶' },
  { m:6,  label:'6+ oy',   emoji:'🧸' },
  { m:8,  label:'8+ oy',   emoji:'🍼' },
  { m:12, label:'12+ oy',  emoji:'🚶' },
  { m:18, label:'18+ oy',  emoji:'🧒' },
  { m:24, label:'2+ yosh', emoji:'🎒' },
];

const BRANDS = [
  { name:'Nestle',       bg:'#ef4444' },
  { name:'Heinz',        bg:'#1d4ed8' },
  { name:'Hipp',         bg:'#16a34a' },
  { name:'Fruto Nyanya', bg:'#f97316' },
  { name:'Gerber',       bg:'#ca8a04' },
  { name:'Bebi',         bg:'#9333ea' },
];

export default function HomePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  return (
    <div style={{ minHeight:'100vh', background:'#fafafa' }}>
      <Navbar />

      {/* ── HERO ── */}
      <section style={{ position:'relative', overflow:'hidden', background:'linear-gradient(135deg,#16a34a 0%,#22c55e 60%,#4ade80 100%)' }}>
        <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
          <div style={{ position:'absolute', top:-80, right:-80, width:360, height:360, borderRadius:'50%', background:'rgba(255,255,255,.08)', filter:'blur(40px)' }} />
          <div style={{ position:'absolute', bottom:0, left:-40, width:280, height:280, borderRadius:'50%', background:'rgba(234,179,8,.15)', filter:'blur(40px)' }} />
        </div>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'64px 20px 88px', textAlign:'center', position:'relative' }}>
          <div className="animate-fade-up" style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(255,255,255,.2)', border:'1px solid rgba(255,255,255,.3)', borderRadius:20, padding:'6px 16px', color:'rgba(255,255,255,.9)', fontSize:'.8rem', fontWeight:700, marginBottom:20 }}>
            <Sparkles size={13} /> O&apos;zbekistondagi #1 baby food platformasi
          </div>
          <h1 className="animate-fade-up-2" style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'clamp(2.2rem,6vw,3.8rem)', color:'white', marginBottom:14, lineHeight:1.1 }}>
            {t('hero.title')}
          </h1>
          <p className="animate-fade-up-3" style={{ color:'rgba(255,255,255,.85)', fontSize:'1.1rem', maxWidth:520, margin:'0 auto 32px', lineHeight:1.7 }}>
            {t('hero.subtitle')}
          </p>

          {/* Search bar */}
          <div className="animate-fade-up-3" style={{ display:'flex', gap:8, maxWidth:520, margin:'0 auto' }}>
            <div style={{ flex:1, display:'flex', alignItems:'center', gap:10, background:'white', borderRadius:14, padding:'12px 18px', boxShadow:'0 8px 32px rgba(0,0,0,.12)' }}>
              <Search size={17} color="#9ca3af" style={{ flexShrink:0 }} />
              <input
                value={q} onChange={e => setQ(e.target.value)}
                placeholder={t('hero.placeholder')}
                style={{ flex:1, background:'none', border:'none', outline:'none', fontSize:'.9rem', color:'#1a1a1a', fontFamily:'Nunito Sans,sans-serif' }}
                onKeyDown={e => { if (e.key==='Enter'&&q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`); }}
              />
            </div>
            <button
              onClick={() => navigate(`/search${q?`?q=${encodeURIComponent(q.trim())}`:''}`) }
              style={{ background:'#eab308', color:'#1a1a1a', border:'none', borderRadius:14, padding:'0 20px', fontWeight:900, fontSize:'.9rem', cursor:'pointer', display:'flex', alignItems:'center', gap:6, boxShadow:'0 8px 24px rgba(234,179,8,.3)', transition:'all .2s', fontFamily:'Nunito,sans-serif', flexShrink:0 }}
              onMouseEnter={e => e.currentTarget.style.background='#ca8a04'}
              onMouseLeave={e => e.currentTarget.style.background='#eab308'}
            >
              <Search size={16} /><span className="hide-mobile">{t('hero.cta')}</span>
            </button>
          </div>

          {/* Quick tags */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginTop:16 }}>
            {['Nestle kasha','Hipp pyure','Fruto Nyanya','6 oy uchun'].map(tag => (
              <button key={tag} onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                style={{ background:'rgba(255,255,255,.2)', border:'1px solid rgba(255,255,255,.3)', color:'white', borderRadius:20, padding:'5px 14px', fontSize:'.78rem', fontWeight:600, cursor:'pointer', fontFamily:'Nunito,sans-serif', transition:'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.3)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.2)'}
              >{tag}</button>
            ))}
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24, maxWidth:300, margin:'48px auto 0' }}>
            {[['200+',t('hero.stat1')],['5000+',t('hero.stat2')],['14',t('hero.stat3')]].map(([v,l]) => (
              <div key={l} style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.6rem', color:'white' }}>{v}</div>
                <div style={{ fontSize:'.75rem', color:'rgba(255,255,255,.7)', marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Wave */}
        <svg style={{ position:'absolute', bottom:0, left:0, right:0 }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 40" fill="#fafafa">
          <path d="M0 40L1440 40L1440 0C1440 0 1080 40 720 40C360 40 0 0 0 0Z"/>
        </svg>
      </section>

      {/* ── AGE FILTERS ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'40px 20px 0' }}>
        <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.3rem', marginBottom:16 }}>👶 Yosh bo&apos;yicha qidiring</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
          {AGE_FILTERS.map(a => (
            <button key={a.m} onClick={() => navigate(`/search?age_min=${a.m}`)}
              style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'16px 8px', background:'white', border:'1.5px solid #f3f4f6', borderRadius:14, cursor:'pointer', transition:'all .2s', fontFamily:'Nunito,sans-serif' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.background='#f0fdf4'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='#f3f4f6'; e.currentTarget.style.background='white'; e.currentTarget.style.transform=''; }}
            >
              <span style={{ fontSize:'1.8rem' }}>{a.emoji}</span>
              <span style={{ fontSize:'.75rem', fontWeight:700, color:'#374151' }}>{a.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px 0' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.3rem' }}>🍽️ Kategoriyalar</h2>
          <Link to="/products" style={{ color:'#16a34a', fontSize:'.85rem', fontWeight:700, textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
            {t('common.seeAll')}<ChevronRight size={15}/>
          </Link>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(8,1fr)', gap:10 }}>
          {CATS.map(c => (
            <Link key={c.slug} to={`/products?category=${c.slug}`}
              style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'16px 8px', background:'white', border:'1.5px solid #f3f4f6', borderRadius:14, textDecoration:'none', transition:'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.boxShadow='0 4px 16px rgba(22,163,74,.1)'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='#f3f4f6'; e.currentTarget.style.boxShadow=''; e.currentTarget.style.transform=''; }}
            >
              <span style={{ fontSize:'2rem' }}>{c.emoji}</span>
              <span style={{ fontSize:'.72rem', fontWeight:700, color:'#374151', textAlign:'center', lineHeight:1.3 }}>
                {t(`categories.${c.slug}`)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── BRANDS ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'32px 20px 0' }}>
        <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.3rem', marginBottom:16 }}>🏷️ Brendlar</h2>
        <div style={{ display:'flex', gap:10, overflowX:'auto', paddingBottom:4 }}>
          {BRANDS.map(b => (
            <Link key={b.name} to={`/search?brand=${encodeURIComponent(b.name)}`}
              style={{ display:'flex', alignItems:'center', gap:10, background:'white', border:'1.5px solid #f3f4f6', borderRadius:14, padding:'10px 18px', textDecoration:'none', flexShrink:0, transition:'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.boxShadow='0 4px 12px rgba(22,163,74,.1)'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='#f3f4f6'; e.currentTarget.style.boxShadow=''; e.currentTarget.style.transform=''; }}
            >
              <div style={{ width:32, height:32, borderRadius:8, background:b.bg, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:900, fontSize:'.85rem', fontFamily:'Nunito,sans-serif' }}>
                {b.name[0]}
              </div>
              <span style={{ fontWeight:700, fontSize:'.875rem', color:'#1a1a1a' }}>{b.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ background:'white', borderTop:'1px solid #f3f4f6', borderBottom:'1px solid #f3f4f6', marginTop:40, padding:'56px 20px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'clamp(1.4rem,3vw,2rem)', marginBottom:8 }}>Nima uchun Kasha Bormi?</h2>
            <p style={{ color:'#6b7280', maxWidth:480, margin:'0 auto' }}>Vaqtingizni tejang — bitta platformadan hamma narsani toping</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:20 }}>
            {[
              { icon:<Search color="#16a34a" size={26}/>, bg:'#f0fdf4', title:'Tez qidirish', desc:"Brend, yosh, ta'mi bo'yicha filtrlang." },
              { icon:<MapPin color="#2563eb" size={26}/>, bg:'#eff6ff', title:"Xaritada ko'rish", desc:"Eng yaqin do'konlarni toping." },
              { icon:<Zap color="#ca8a04" size={26}/>, bg:'#fefce8', title:'Real-time holat', desc:"Ombor holati real vaqtda yangilanadi." },
              { icon:<Truck color="#9333ea" size={26}/>, bg:'#faf5ff', title:'Yetkazib berish', desc:"Yetkazib beruvchi do'konlarni toping." },
              { icon:<Baby color="#db2777" size={26}/>, bg:'#fdf2f8', title:"Yosh bo'yicha", desc:'Farzandingiz yoshiga mos mahsulot.' },
              { icon:<ShieldCheck color="#16a34a" size={26}/>, bg:'#f0fdf4', title:'Tasdiqlangan', desc:"Barcha do'konlar verifikatsiyadan o'tgan." },
            ].map((f,i) => (
              <div key={i} style={{ display:'flex', gap:14, padding:'18px', background:'#f9fafb', borderRadius:14, transition:'all .2s', cursor:'default' }}
                onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='#f9fafb'; e.currentTarget.style.boxShadow=''; }}
              >
                <div style={{ width:48, height:48, background:f.bg, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{f.icon}</div>
                <div>
                  <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:700, marginBottom:4 }}>{f.title}</div>
                  <p style={{ fontSize:'.875rem', color:'#6b7280', margin:0, lineHeight:1.5 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'56px 20px' }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'clamp(1.4rem,3vw,2rem)' }}>Qanday ishlaydi?</h2>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:20 }}>
          {[
            { step:'01', emoji:'🔍', title:'Qidiring', desc:'Mahsulot yoki brend qidiring' },
            { step:'02', emoji:'📍', title:"Do'konni tanlang", desc:"Yaqin do'konni ko'ring" },
            { step:'03', emoji:'📞', title:"Bog'laning", desc:'Telefon yoki Telegram orqali' },
            { step:'04', emoji:'🎉', title:'Oling!', desc:'Yetkazib berish yoki o\'zingiz boring' },
          ].map((s,i) => (
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ width:60, height:60, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', boxShadow:'0 4px 16px rgba(22,163,74,.25)' }}>
                <span style={{ fontSize:'1.8rem' }}>{s.emoji}</span>
              </div>
              <div style={{ fontSize:'.72rem', fontWeight:900, color:'#16a34a', marginBottom:4, letterSpacing:'.5px' }}>{s.step}</div>
              <div style={{ fontFamily:'Nunito,sans-serif', fontWeight:700, marginBottom:4 }}>{s.title}</div>
              <p style={{ fontSize:'.8rem', color:'#6b7280', margin:0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'0 20px 56px' }}>
        <div style={{ background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:24, padding:'52px 40px', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,.08)' }} />
          <div style={{ position:'absolute', bottom:-40, left:-40, width:200, height:200, borderRadius:'50%', background:'rgba(234,179,8,.15)' }} />
          <div style={{ position:'relative' }}>
            <div style={{ fontSize:'3rem', marginBottom:12 }}>🏪</div>
            <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'clamp(1.4rem,3vw,2rem)', color:'white', marginBottom:10 }}>
              {t('store.registerTitle')}
            </h2>
            <p style={{ color:'rgba(255,255,255,.8)', maxWidth:400, margin:'0 auto 28px' }}>{t('store.registerSub')}</p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
              <Link to="/auth?mode=register" style={{ background:'white', color:'#15803d', padding:'12px 28px', borderRadius:14, fontWeight:800, textDecoration:'none', fontFamily:'Nunito,sans-serif', boxShadow:'0 4px 20px rgba(0,0,0,.12)' }}>
                Bepul ro&apos;yxatdan o&apos;tish
              </Link>
              <Link to="/subscription" style={{ background:'#eab308', color:'#1a1a1a', padding:'12px 28px', borderRadius:14, fontWeight:800, textDecoration:'none', fontFamily:'Nunito,sans-serif', boxShadow:'0 4px 20px rgba(234,179,8,.3)' }}>
                Tariflarni ko&apos;rish →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background:'white', borderTop:'1px solid #f3f4f6', padding:'28px 20px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:30, height:30, borderRadius:8, background:'linear-gradient(135deg,#16a34a,#22c55e)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:900, fontSize:'.7rem', fontFamily:'Nunito,sans-serif' }}>KB</div>
            <span style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, color:'#1a1a1a' }}>Kasha Bormi?</span>
          </div>
          <span style={{ fontSize:'.85rem', color:'#9ca3af' }}>© 2024 Kasha Bormi? — O&apos;zbekiston</span>
          <div style={{ display:'flex', gap:16 }}>
            {['Haqida','Aloqa','Maxfiylik'].map(l => (
              <Link key={l} to="#" style={{ fontSize:'.85rem', color:'#6b7280', textDecoration:'none', transition:'color .2s' }}
                onMouseEnter={e => e.currentTarget.style.color='#16a34a'}
                onMouseLeave={e => e.currentTarget.style.color='#6b7280'}
              >{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
