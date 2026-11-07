import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchProduct, toCardProduct } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchProduct(id)
      .then((data) => {
        if (!active) return;
        const mapped = toCardProduct(data);
        setProduct(mapped);
        const firstAvailable = mapped.variants.find((item) => item.stock > 0) || mapped.variants[0];
        setSelectedId(firstAvailable?.id ?? null);
        setQuantity(1);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Product not found');
          setProduct(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const selected = useMemo(
    () => product?.variants.find((item) => item.id === selectedId) || product?.variants[0],
    [product, selectedId],
  );

  const inStock = (selected?.stock ?? 0) > 0;
  const maxQty = selected?.stock ?? 1;

  function requireLogin() {
    navigate('/login', { state: { from: location.pathname } });
  }

  async function handleAddToCart() {
    if (!selected) return;
    if (!isAuthenticated) {
      requireLogin();
      return;
    }
    setBusy(true);
    setActionError('');
    setNotice('');
    try {
      await addItem(selected.id, quantity);
      setNotice('Added to cart');
    } catch (err) {
      setActionError(err.message || 'Could not add to cart');
    } finally {
      setBusy(false);
    }
  }

  async function handleBuyNow() {
    if (!selected) return;
    if (!isAuthenticated) {
      requireLogin();
      return;
    }
    setBusy(true);
    setActionError('');
    try {
      await addItem(selected.id, quantity);
      navigate('/checkout');
    } catch (err) {
      setActionError(err.message || 'Could not add to cart');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <section className="sk-section">
        <div className="sk-container">
          <p className="text-muted mb-0">Loading product…</p>
        </div>
      </section>
    );
  }

  if (error || !product || !selected) {
    return (
      <section className="sk-section">
        <div className="sk-container text-center">
          <h1 className="sk-section-title">Product not found</h1>
          <p className="sk-section-subtitle mx-auto mb-4">{error || 'This item is unavailable.'}</p>
          <Link className="btn btn-sk-primary" to="/products">
            Back to products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sk-section">
      <div className="sk-container">
        <nav className="sk-breadcrumb mb-4" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className="sk-product-detail">
          <div className="sk-product-detail-media">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="sk-product-media-inner" role="img" aria-label={`${product.name} image`}>
                <i className={`bi ${product.icon || 'bi-box'}`} aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="sk-product-detail-copy">
            <div className="sk-product-category">{product.categoryName}</div>
            <h1 className="sk-section-title">{product.name}</h1>
            <p className="sk-section-subtitle mb-4">
              {product.description || 'Premium nutrition for everyday use.'}
            </p>

            <div className="sk-weight-options" role="group" aria-label="Pack size">
              {product.variants.map((variant) => (
                <button
                  type="button"
                  key={variant.id}
                  className={`sk-weight-chip${variant.id === selected.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedId(variant.id);
                    setQuantity(1);
                    setNotice('');
                    setActionError('');
                  }}
                >
                  {variant.weightLabel}
                </button>
              ))}
            </div>

            <div className="sk-product-price-row mb-2">
              <span className="sk-product-price">{formatPrice(selected.price)}</span>
            </div>
            <p className={`sk-product-stock ${inStock ? 'in-stock' : 'out-stock'}`}>
              {inStock ? `${selected.stock} in stock` : 'Out of stock'}
            </p>

            <div className="sk-qty-row">
              <label htmlFor="qty">Quantity</label>
              <div className="sk-qty-control">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  −
                </button>
                <input
                  id="qty"
                  type="number"
                  min="1"
                  max={maxQty}
                  value={quantity}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    if (Number.isNaN(next)) return;
                    setQuantity(Math.min(maxQty, Math.max(1, next)));
                  }}
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!inStock || quantity >= maxQty}
                  onClick={() => setQuantity((value) => Math.min(maxQty, value + 1))}
                >
                  +
                </button>
              </div>
            </div>

            {actionError ? <div className="alert alert-danger py-2">{actionError}</div> : null}
            {notice ? <div className="alert alert-success py-2">{notice}</div> : null}

            <div className="sk-hero-actions">
              <button
                type="button"
                className="btn btn-sk-primary"
                disabled={!inStock || busy}
                onClick={handleAddToCart}
              >
                {busy ? 'Please wait…' : 'Add to Cart'}
              </button>
              <button
                type="button"
                className="btn btn-sk-outline"
                disabled={!inStock || busy}
                onClick={handleBuyNow}
              >
                Buy Now
              </button>
            </div>
            <p className="small text-muted mt-3 mb-0">
              Buy Now adds this pack to your cart and opens Cash on Delivery checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
