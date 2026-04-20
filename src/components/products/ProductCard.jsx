import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Truck, Phone, MessageCircle, Bell, Star } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { cn, formatPrice, getAgeLabel, getStockStatus, getDiscount } from '../../lib/utils.js';
import { Badge } from '../ui/index.jsx';

export default function ProductCard({ storeProduct, showStore = true, compact = false }) {
  const { t, lang } = useI18n();
  const [isFav, setIsFav] = useState(false);
  const [notifySet, setNotifySet] = useState(false);

  const product = storeProduct?.product;
  const store = storeProduct?.store;
  if (!product) return null;

  const name = product[`name_${lang}`] || product.name_uz || '';
  const stockStatus = getStockStatus(storeProduct.stock_quantity || 0);
  const discountPct = storeProduct.old_price ? getDiscount(storeProduct.price, storeProduct.old_price) : 0;

  const stockColors = { ok:'#16a34a', low:'#f97316', out:'#ef4444' };
  const stockLabels = {
    ok: `${storeProduct.stock_quantity} ${t('product.pieces')}`,
    low: `${t('product.lowStock')} (${storeProduct.stock_quantity} ${t('product.pieces')})`,
    out: t('product.outOfStock'),
  };

  return (
    <div style={{
      background:'white', borderRadius:16, border:'1px solid #f3f4f6',
      boxShadow:'0 2px 12px rgba(0,0,0,.06)',
      overflow:'hidden', position:'relative',
      display:'flex', flexDirection: compact ? 'row' : 'column',
      transition:'all .2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,.06)'; }}
    >
      {/* Promo ribbon */}
      {storeProduct.is_on_promotion && discountPct > 0 && (
        <div className="promo-ribbon">-{discountPct}%</div>
      )}

      {/* Image */}
      <Link to={`/products/${product.id}`} style={{ display:'block', textDecoration:'none', flexShrink: compact ? 0 : undefined }}>
        <div style={{
          height: compact ? '100%' : 176,
          width: compact ? 80 : '100%',
          background:'linear-gradient(135deg,#f0fdf4,#fefce8)',
          display:'flex', alignItems:'center', justifyContent:'center',
          overflow:'hidden', position:'relative',
        }}>
          {product.image_url ? (
            <img src={product.image_url} alt={name} style={{ width:'100%', height:'100%', objectFit:'contain' }} />
          ) : (
            <span style={{ fontSize: compact ? '2rem' : '3.5rem' }}>🍼</span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div style={{ padding: compact ? '12px' : '14px', flex:1, display:'flex', flexDirection:'column', gap:6 }}>
        {/* Badges */}
        <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
          <Badge variant="green" style={{ fontSize:'.7rem' }}>
            {getAgeLabel(product.age_min_months, lang)}
          </Badge>
          {product.is_organic && <Badge variant="green">🌱</Badge>}
          {product.is_halal && <Badge variant="yellow">☪️</Badge>}
        </div>

        {/* Name */}
        <Link to={`/products/${product.id}`} style={{ textDecoration:'none' }}>
          <h3 style={{
            fontFamily:'Nunito,sans-serif', fontWeight:700, fontSize: compact ? '.875rem' : '1rem',
            color:'#1a1a1a', lineHeight:1.3, margin:0,
            display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
          }}>{name}</h3>
          {!compact && product.brand && (
            <p style={{ fontSize:'.75rem', color:'#9ca3af', margin:'2px 0 0', fontWeight:500 }}>
              {product.brand.name}
            </p>
          )}
        </Link>

        {/* Stock */}
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ width:9, height:9, borderRadius:'50%', background:stockColors[stockStatus], flexShrink:0 }} />
          <span style={{ fontSize:'.78rem', fontWeight:700, color:stockColors[stockStatus] }}>
            {stockLabels[stockStatus]}
          </span>
        </div>

        {/* Price */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontFamily:'Nunito,sans-serif', fontWeight:900, fontSize:'1.1rem', color:'#1a1a1a' }}>
            {formatPrice(storeProduct.price)}
          </span>
          {storeProduct.old_price && (
            <span style={{ fontSize:'.8rem', color:'#9ca3af', textDecoration:'line-through' }}>
              {formatPrice(storeProduct.old_price)}
            </span>
          )}
        </div>

        {/* Store & actions */}
        {showStore && store && !compact && (
          <div style={{ marginTop:6, paddingTop:10, borderTop:'1px solid #f3f4f6' }}>
            <Link to={`/stores/${store.slug}`}
              style={{ display:'flex', alignItems:'center', gap:5, fontSize:'.78rem', color:'#6b7280', textDecoration:'none', marginBottom:8, fontWeight:500 }}
            >
              <MapPin size={11} style={{ flexShrink:0 }} />
              <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{store.name}</span>
              {store.has_delivery && (
                <Badge variant="blue" style={{ marginLeft:'auto', fontSize:'.68rem', display:'flex', alignItems:'center', gap:3, flexShrink:0 }}>
                  <Truck size={9} />{t('product.delivery')}
                </Badge>
              )}
            </Link>

            <div style={{ display:'flex', gap:6 }}>
              {stockStatus === 'out' ? (
                <button
                  onClick={() => setNotifySet(true)}
                  style={{
                    flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                    padding:'8px 10px', borderRadius:10, fontSize:'.78rem', fontWeight:700, cursor:'pointer',
                    background: notifySet ? '#f0fdf4' : '#f9fafb',
                    border: `1.5px solid ${notifySet ? '#bbf7d0' : '#e5e7eb'}`,
                    color: notifySet ? '#15803d' : '#6b7280',
                    transition:'all .2s',
                  }}
                >
                  <Bell size={12} />
                  {notifySet ? t('product.notifySet') : t('product.notify')}
                </button>
              ) : (
                <a
                  href={`tel:${store.phone}`}
                  style={{
                    flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                    padding:'8px 10px', background:'#16a34a', color:'white',
                    borderRadius:10, fontSize:'.78rem', fontWeight:700, textDecoration:'none',
                    transition:'background .2s',
                  }}
                >
                  <Phone size={12} />{t('product.call')}
                </a>
              )}

              {store.telegram_username && (
                <a
                  href={`https://t.me/${store.telegram_username}`}
                  target="_blank" rel="noreferrer"
                  style={{
                    display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                    padding:'8px 12px', background:'#0088cc', color:'white',
                    borderRadius:10, fontSize:'.78rem', fontWeight:700, textDecoration:'none',
                    transition:'background .2s',
                  }}
                >
                  <MessageCircle size={12} />TG
                </a>
              )}

              <button
                onClick={() => setIsFav(p => !p)}
                style={{
                  padding:'8px', borderRadius:10, border:'1.5px solid', cursor:'pointer',
                  background: isFav ? '#fef2f2' : 'white',
                  borderColor: isFav ? '#fecaca' : '#e5e7eb',
                  color: isFav ? '#ef4444' : '#9ca3af',
                  transition:'all .2s', display:'flex', alignItems:'center', justifyContent:'center',
                }}
              >
                <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Compact fav */}
      {compact && (
        <button
          onClick={() => setIsFav(p => !p)}
          style={{ position:'absolute', top:8, right:8, padding:6, borderRadius:8, background:'rgba(255,255,255,.9)', border:'none', cursor:'pointer', color: isFav ? '#ef4444' : '#9ca3af' }}
        >
          <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
        </button>
      )}
    </div>
  );
}
