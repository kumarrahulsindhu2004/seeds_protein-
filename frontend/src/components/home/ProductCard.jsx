import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getLowestVariant } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function ProductCard({ product }) {
  const [busy, setBusy] = useState(false);
  const variant = getLowestVariant(product);
  const inStock = (variant?.stock ?? 0) > 0;
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  async function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!variant) {
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
      return;
    }
    setBusy(true);
    try {
      await addItem(variant.id, 1);
    } catch (err) {
      window.alert(err.message || 'Could not add to cart');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="sk-product-card">
      <Link to={`/products/${product.id}`} className="sk-product-media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <div
            className="sk-product-media-inner"
            role="img"
            aria-label={`${product.name} placeholder image`}
          >
            <i className={`bi ${product.icon || 'bi-box'}`} aria-hidden="true" />
          </div>
        )}
      </Link>

      <div className="sk-product-body">
        <div className="sk-product-category">{product.categoryName}</div>
        <h3 className="sk-product-name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="sk-product-desc">
          {product.description || 'Premium nutrition for everyday use.'}
        </p>

        <div className="sk-product-meta">
          <span className="sk-product-weight">{variant?.weightLabel || '—'}</span>
          <span className={`sk-product-stock ${inStock ? 'in-stock' : 'out-stock'}`}>
            {inStock ? 'In stock' : 'Out of stock'}
          </span>
        </div>

        <div className="sk-product-price-row">
          <span className="sk-product-price">{variant ? formatPrice(variant.price) : '—'}</span>
        </div>

        <div className="sk-product-actions">
          <Link className="btn btn-sk-outline" to={`/products/${product.id}`}>
            View Product
          </Link>
          <button
            type="button"
            className="btn btn-sk-primary"
            disabled={!inStock || busy}
            onClick={handleAddToCart}
          >
            {busy ? 'Adding…' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
