import { Link } from 'react-router-dom';
import { MapPin, Phone, Truck, Star, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { formatPrice, isOpen } from '../../lib/utils.js';
import { Badge } from '../ui/index.jsx';

export default function StoreCard({ store, distance }) {
  const { t } = useI18n();
  const open = isOpen(store.working_hours);

  return (
    <div style={{
      background:'white', borderRadius:16, border:'1px solid #f3f4f6',
      boxShadow:'0 2px 12px rgba(0,0,0,.06)', overflow:'hidden',
      transition:'all .2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,.06)'; }}
    >
      {/* Header */}
      <div style={{ padding:'16px 16px 12px', display:'flex', alignItems:'flex-start', gap:12 }}>
        <div style={{
          width:56, height:56, borderRadius:12, flexShrink:0, overflow:'hidden',
          background:'linear-gradient(135deg,#f0fdf4,#fefce8)',
          display:'flex', alignItems:'center', justifyContent:'center',
          border:'1px solid #f3f4f6', fontSize:'1.8rem',
        }}>
          {store.logo_url ? <img src={store.logo_url} alt={store.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/> : '🏪'}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                <h3 style={{ fontFamily:'Nunito,sans-serif', fontWeight:800, fontSize:'1rem', color:'#1a1a1a', margin:0 }}>
                  {store.name}
                </h3>
                {store.status === 'verified' && <CheckCircle2 size={15} color="#16a34a" />}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4, flexWrap:'wrap' }}>
                <span style={{
                  fontSize:'.72rem', fontWeight:700, padding:'2px 8px', borderRadius:20,
                  background: open ? '#dcfce7' : '#f3f4f6',
                  color: open ? '#15803d' : '#6b7280',
                }}>
                  {open ? t('store.open') : t('store.closed')}
                </span>
                {distance !== undefined && (
                  <span style={{ fontSize:'.72rem', color:'#9ca3af', display:'flex', alignItems:'center', gap:3 }}>
                    <MapPin size={10} />{distance < 1 ? `${Math.round(distance*1000)} m` : `${distance.toFixed(1)} km`}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:4, background:'#fefce8', padding:'5px 8px', borderRadius:8, flexShrink:0 }}>
              <Star size={13} color="#eab308" fill="#eab308" />
              <span style={{ fontWeight:800, fontSize:'.85rem', color:'#1a1a1a' }}>{store.rating?.toFixed(1)||'0.0'}</span>
              <span style={{ fontSize:'.72rem', color:'#9ca3af' }}>({store.review_count||0})</span>
            </div>
          </div>
          <p style={{ fontSize:'.78rem', color:'#6b7280', margin:'6px 0 0', display:'flex', alignItems:'flex-start', gap:4 }}>
            <MapPin size={11} style={{ flexShrink:0, marginTop:1, color:'#9ca3af' }} />
            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{store.address}</span>
          </p>
        </div>
      </div>

      {/* Chips */}
      <div style={{ padding:'0 16px 12px', display:'flex', gap:6, flexWrap:'wrap' }}>
        {store.has_delivery && (
          <div style={{ display:'flex', alignItems:'center', gap:5, background:'#eff6ff', color:'#1d4ed8', padding:'5px 10px', borderRadius:8, fontSize:'.75rem', fontWeight:700 }}>
            <Truck size={12} />{t('store.delivery')}
            {store.delivery_min_price && <span style={{ color:'#3b82f6', fontWeight:400 }}> {t('store.from')} {formatPrice(store.delivery_min_price)}</span>}
          </div>
        )}
        {store.telegram_username && (
          <div style={{ display:'flex', alignItems:'center', gap:5, background:'#f0f9ff', color:'#0369a1', padding:'5px 10px', borderRadius:8, fontSize:'.75rem', fontWeight:700 }}>
            <MessageCircle size={12} />Telegram
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ padding:'12px 16px 16px', borderTop:'1px solid #f9fafb', display:'flex', gap:8 }}>
        <Link to={`/stores/${store.slug}`} style={{
          flex:1, display:'flex', alignItems:'center', justifyContent:'center',
          padding:'10px', background:'linear-gradient(135deg,#16a34a,#22c55e)',
          color:'white', borderRadius:12, fontSize:'.875rem', fontWeight:700,
          textDecoration:'none', boxShadow:'0 2px 8px rgba(22,163,74,.25)', transition:'all .2s',
        }}>
          {t('store.viewProducts')}
        </Link>
        <a href={`tel:${store.phone}`} style={{
          display:'flex', alignItems:'center', justifyContent:'center', gap:5,
          padding:'10px 16px', border:'1.5px solid #e5e7eb', borderRadius:12,
          fontSize:'.875rem', fontWeight:700, color:'#374151', textDecoration:'none', transition:'all .2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='#16a34a'; e.currentTarget.style.color='#16a34a'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='#e5e7eb'; e.currentTarget.style.color='#374151'; }}
        >
          <Phone size={15} />
          <span className="hide-mobile">{t('store.contact')}</span>
        </a>
        {store.telegram_username && (
          <a href={`https://t.me/${store.telegram_username}`} target="_blank" rel="noreferrer" style={{
            display:'flex', alignItems:'center', justifyContent:'center',
            padding:'10px 14px', background:'#0088cc', color:'white',
            borderRadius:12, transition:'background .2s', textDecoration:'none',
          }}>
            <MessageCircle size={16} />
          </a>
        )}
      </div>
    </div>
  );
}
