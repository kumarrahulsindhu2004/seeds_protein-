import { Link } from 'react-router-dom';
import { getLowestVariant } from '../../api/client';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function packStyle(product) {
  const name = String(product.name || '').toLowerCase();
  if (name.includes('berry')) {
    return { tone: 'berry', icon: 'bi-flower1', label: 'BERRY PROTEIN BAR' };
  }
  if (name.includes('cocoa') || name.includes('chocolate')) {
    return { tone: 'cocoa', icon: 'bi-stars', label: 'COCOA PROTEIN BAR' };
  }
  if (name.includes('chia') || name.includes('seed')) {
    return { tone: 'chia', icon: 'bi-asterisk', label: name.includes('chia') ? 'CHIA SEEDS' : product.name.toUpperCase() };
  }
  if (name.includes('almond')) {
    return { tone: 'almond', icon: 'bi-diamond', label: 'ALMOND PROTEIN BAR' };
  }
  if (String(product.categoryName || '').toLowerCase().includes('protein')) {
    return { tone: 'almond', icon: 'bi-diamond', label: product.name.toUpperCase() };
  }
  return { tone: 'chia', icon: 'bi-flower1', label: product.name.toUpperCase() };
}

function FeaturedProductCard({ product }) {
  const variant = getLowestVariant(product);
  const inStock = (variant?.stock ?? 0) > 0;
  const pack = packStyle(product);

  return (
    <article className="sk-featured-card">
      <div className="sk-featured-media">
        <span className="sk-featured-badge">{product.categoryName || 'Intellimart'}</span>
        <button
          type="button"
          className="sk-featured-wish"
          aria-label="Wishlist is not available yet"
          title="Wishlist coming soon"
          disabled
        >
          <i className="bi bi-heart" aria-hidden="true" />
        </button>

        <Link to={`/products/${product.id}`} className="sk-featured-visual" aria-label={`View ${product.name}`}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" />
          ) : (
            <div className={`sk-pack sk-pack-${pack.tone}`} role="img" aria-label={`${product.name} packaging`}>
              <span className="sk-pack-brand">Intellimart</span>
              <span className="sk-pack-icon" aria-hidden="true">
                <i className={`bi ${pack.icon}`} />
              </span>
              <span className="sk-pack-name">{pack.label}</span>
            </div>
          )}
        </Link>
      </div>

      <div className="sk-featured-body">
        <div className="sk-featured-category">{product.categoryName}</div>
        <h3 className="sk-featured-name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="sk-featured-desc">
          {product.description || 'Premium nutrition for everyday use.'}
        </p>

        <div className="sk-featured-meta">
          <span>{variant?.weightLabel || '—'}</span>
          <span className={`sk-featured-stock ${inStock ? 'is-in' : 'is-out'}`}>
            <span className="sk-featured-dot" aria-hidden="true" />
            {inStock ? 'In stock' : 'Out of stock'}
          </span>
        </div>

        <div className="sk-featured-price">{variant ? formatPrice(variant.price) : '—'}</div>

        <Link className="btn btn-sk-primary sk-featured-cta" to={`/products/${product.id}`}>
          View Product
        </Link>
      </div>
    </article>
  );
}

export default FeaturedProductCard;
