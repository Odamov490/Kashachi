import { useApp } from '../../contexts/AppContext.jsx';
import { cn } from '../../lib/utils.js';

// ── Spinner ────────────────────────────────────────────────────────────────────
export function Spinner({ size = 36 }) {
  return (
    <div className="flex items-center justify-center p-16">
      <div style={{
        width: size, height: size,
        border: '3px solid #e5e7eb',
        borderTopColor: '#16a34a',
        borderRadius: '50%',
        animation: 'spin .7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Toast ──────────────────────────────────────────────────────────────────────
export function ToastContainer() {
  const { toasts } = useApp();
  const colors = { success: '#16a34a', error: '#ef4444', info: '#3b82f6', warning: '#f59e0b' };
  const icons  = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  return (
    <div style={{ position:'fixed', bottom:80, right:16, zIndex:999, display:'flex', flexDirection:'column', gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} className="animate-scale-in" style={{
          background:'white', borderRadius:12, padding:'12px 16px',
          boxShadow:'0 4px 20px rgba(0,0,0,.12)',
          borderLeft:`4px solid ${colors[t.type]||colors.info}`,
          display:'flex', alignItems:'center', gap:10,
          minWidth:220, maxWidth:340, fontSize:'.875rem',
        }}>
          <span style={{color:colors[t.type]||colors.info,fontWeight:700}}>{icons[t.type]||icons.info}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ── Modal ──────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide }) {
  return (
    <div
      className="animate-fade-in"
      style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(0,0,0,.5)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="animate-scale-in"
        style={{ background:'white', borderRadius:20, padding:32, width:'100%', maxWidth:wide?700:500, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 24px 64px rgba(0,0,0,.2)' }}
      >
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
          <h2 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1.25rem' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:'1.4rem', color:'#9ca3af', cursor:'pointer', lineHeight:1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Avatar ─────────────────────────────────────────────────────────────────────
export function Avatar({ user, size = 40 }) {
  const init = (user?.full_name || user?.email || '?')[0].toUpperCase();
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%', overflow:'hidden', flexShrink:0,
      background:'linear-gradient(135deg,#16a34a,#22c55e)',
      display:'flex', alignItems:'center', justifyContent:'center',
      color:'white', fontWeight:700, fontSize:size*.38,
      fontFamily:'Nunito,sans-serif',
    }}>
      {user?.avatar_url ? <img src={user.avatar_url} alt={user.full_name} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : init}
    </div>
  );
}

// ── Btn ────────────────────────────────────────────────────────────────────────
export function Btn({ children, variant='primary', size='md', full, disabled, onClick, type='button', style:s, className }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all cursor-pointer border-none outline-none';
  const sizes = { sm:'px-3 py-1.5 text-xs', md:'px-5 py-2.5 text-sm', lg:'px-7 py-3.5 text-base' };
  const variants = {
    primary:  'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-lg shadow-green-200 hover:from-green-700 hover:to-green-600 active:scale-95',
    outline:  'bg-white border-2 border-green-600 text-green-700 hover:bg-green-50 active:scale-95',
    ghost:    'bg-transparent text-gray-600 hover:bg-gray-100 active:scale-95',
    danger:   'bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 active:scale-95',
    yellow:   'bg-gradient-to-r from-yellow-400 to-yellow-300 text-gray-900 shadow-lg shadow-yellow-200 hover:from-yellow-500 active:scale-95',
    secondary:'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95',
  };
  return (
    <button
      type={type} onClick={onClick} disabled={disabled}
      className={cn(base, sizes[size], variants[variant], full&&'w-full justify-center', disabled&&'opacity-50 cursor-not-allowed !transform-none', className)}
      style={s}
    >
      {children}
    </button>
  );
}

// ── Badge ──────────────────────────────────────────────────────────────────────
export function Badge({ children, variant='green', className }) {
  const variants = {
    green:  'bg-green-100 text-green-700 border border-green-200',
    yellow: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    red:    'bg-red-100 text-red-700 border border-red-200',
    orange: 'bg-orange-100 text-orange-700 border border-orange-200',
    blue:   'bg-blue-100 text-blue-700 border border-blue-200',
    gray:   'bg-gray-100 text-gray-600',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold', variants[variant]||variants.green, className)}>
      {children}
    </span>
  );
}

// ── FormGroup ──────────────────────────────────────────────────────────────────
export function FormGroup({ label, children }) {
  return (
    <div style={{ marginBottom:18 }}>
      {label && <label style={{ display:'block', fontSize:'.8rem', fontWeight:700, color:'#4b5563', marginBottom:6, textTransform:'uppercase', letterSpacing:'.3px' }}>{label}</label>}
      {children}
    </div>
  );
}

// ── Input ──────────────────────────────────────────────────────────────────────
export function Input({ ...props }) {
  return (
    <input
      {...props}
      style={{
        width:'100%', padding:'11px 14px',
        border:'1.5px solid #e5e7eb', borderRadius:10,
        background:'#f9fafb', color:'#1a1a1a',
        fontSize:'.9rem', outline:'none', fontFamily:'Nunito Sans,sans-serif',
        transition:'border-color .2s, box-shadow .2s',
        ...props.style,
      }}
      onFocus={e => { e.target.style.borderColor='#16a34a'; e.target.style.boxShadow='0 0 0 3px rgba(22,163,74,.1)'; }}
      onBlur={e => { e.target.style.borderColor='#e5e7eb'; e.target.style.boxShadow='none'; }}
    />
  );
}

// ── Textarea ───────────────────────────────────────────────────────────────────
export function Textarea({ ...props }) {
  return (
    <textarea
      {...props}
      style={{
        width:'100%', padding:'11px 14px',
        border:'1.5px solid #e5e7eb', borderRadius:10,
        background:'#f9fafb', color:'#1a1a1a',
        fontSize:'.9rem', outline:'none', resize:'vertical', minHeight:90,
        fontFamily:'Nunito Sans,sans-serif', transition:'border-color .2s',
        ...props.style,
      }}
      onFocus={e => { e.target.style.borderColor='#16a34a'; }}
      onBlur={e => { e.target.style.borderColor='#e5e7eb'; }}
    />
  );
}

// ── Select ─────────────────────────────────────────────────────────────────────
export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      style={{
        width:'100%', padding:'11px 14px',
        border:'1.5px solid #e5e7eb', borderRadius:10,
        background:'#f9fafb', color:'#1a1a1a',
        fontSize:'.9rem', outline:'none', cursor:'pointer',
        fontFamily:'Nunito Sans,sans-serif', transition:'border-color .2s',
        ...props.style,
      }}
    >
      {children}
    </select>
  );
}

// ── ProgressBar ────────────────────────────────────────────────────────────────
export function ProgressBar({ value=0, max=100, color }) {
  const pct = Math.min(100, Math.round((value/max)*100));
  return (
    <div style={{ height:8, background:'#f3f4f6', borderRadius:4, overflow:'hidden' }}>
      <div style={{ width:`${pct}%`, height:'100%', background:color||'linear-gradient(90deg,#16a34a,#4ade80)', borderRadius:4, transition:'width .5s ease' }} />
    </div>
  );
}

// ── Stars ──────────────────────────────────────────────────────────────────────
export function Stars({ rating=0 }) {
  return (
    <span style={{ color:'#eab308', fontSize:'.9rem' }}>
      {[1,2,3,4,5].map(i => <span key={i} style={{ opacity: i<=Math.round(rating)?1:.25 }}>★</span>)}
    </span>
  );
}

// ── EmptyState ─────────────────────────────────────────────────────────────────
export function EmptyState({ icon='📦', title, sub, action }) {
  return (
    <div style={{ textAlign:'center', padding:'60px 24px', color:'#9ca3af' }}>
      <div style={{ fontSize:'3rem', marginBottom:16, opacity:.7 }}>{icon}</div>
      {title && <h3 style={{ color:'#6b7280', fontFamily:'Nunito,sans-serif', marginBottom:8 }}>{title}</h3>}
      {sub && <p style={{ fontSize:'.875rem', maxWidth:280, margin:'0 auto' }}>{sub}</p>}
      {action && <div style={{ marginTop:20 }}>{action}</div>}
    </div>
  );
}

// ── SkeletonCard ───────────────────────────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div style={{ background:'white', borderRadius:16, border:'1px solid #f3f4f6', overflow:'hidden' }}>
      <div className="skeleton" style={{ height:176 }} />
      <div style={{ padding:14 }}>
        <div className="skeleton" style={{ height:16, width:'60%', marginBottom:10 }} />
        <div className="skeleton" style={{ height:20, width:'80%', marginBottom:10 }} />
        <div className="skeleton" style={{ height:14, width:'40%', marginBottom:16 }} />
        <div style={{ display:'flex', gap:8 }}>
          <div className="skeleton" style={{ height:36, flex:1, borderRadius:10 }} />
          <div className="skeleton" style={{ height:36, width:36, borderRadius:10 }} />
        </div>
      </div>
    </div>
  );
}
