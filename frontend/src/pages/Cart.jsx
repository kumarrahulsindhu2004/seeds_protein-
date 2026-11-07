import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function Cart() {
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return cart.items || [];
    }
    return (cart.items || []).filter((item) => {
      const haystack = [item.productName, item.categoryName, item.weightLabel]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [cart.items, search]);

  if (!isAuthenticated) {
    return (
      <section className="sk-orders-page" aria-label="Cart">
        <div className="sk-orders-container text-center">
          <h1 className="sk-section-title">Your cart</h1>
          <p className="sk-section-subtitle mx-auto mb-4">Login to add products and view your cart.</p>
          <Link className="btn btn-sk-primary" to="/login" state={{ from: location.pathname }}>
            Login to continue
          </Link>
        </div>
      </section>
    );
  }

  async function changeQty(item, nextQty) {
    if (nextQty < 1 || nextQty > item.stock) {
      return;
    }
    try {
      await updateItem(item.id, nextQty);
    } catch (err) {
      window.alert(err.message || 'Could not update quantity');
    }
  }

  async function handleRemove(id) {
    try {
      await removeItem(id);
    } catch (err) {
      window.alert(err.message || 'Could not remove item');
    }
  }

  return (
    <section className="sk-orders-page" aria-label="Cart">
      <div className="sk-orders-container">
        <div className="sk-orders-toolbar">
          <form
            className="sk-orders-search"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <label className="visually-hidden" htmlFor="cartSearch">
              Search your cart
            </label>
            <input
              id="cartSearch"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your cart here"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {loading ? <p className="text-muted">Loading cart…</p> : null}

        {!loading && cart.items.length === 0 ? (
          <div className="sk-orders-empty">
            <p className="mb-3">Your cart is empty.</p>
            <Link className="btn btn-sk-primary" to="/products">
              Browse products
            </Link>
          </div>
        ) : null}

        {!loading && cart.items.length > 0 && items.length === 0 ? (
          <div className="sk-orders-empty">
            <p className="mb-3">No cart items match your search.</p>
            <button type="button" className="btn btn-sk-outline" onClick={() => setSearch('')}>
              Clear search
            </button>
          </div>
        ) : null}

        {cart.items.length > 0 ? (
          <div className="sk-cart-layout">
            <div className="sk-orders-table" role="table" aria-label="Cart items">
              {items.map((item) => (
                <article key={item.id} className="sk-orders-row sk-cart-row" role="row">
                  <div className="sk-orders-row-product" role="cell">
                    <Link to={`/products/${item.productId}`} className="sk-orders-thumb">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} />
                      ) : (
                        <i className="bi bi-box" aria-hidden="true" />
                      )}
                    </Link>
                    <div className="sk-orders-product-meta">
                      <Link className="sk-orders-product-name" to={`/products/${item.productId}`}>
                        {item.productName}
                      </Link>
                      <div className="sk-orders-product-attrs">
                        {item.categoryName ? `${item.categoryName} · ` : ''}
                        {item.weightLabel}
                      </div>
                      {!item.available ? (
                        <div className="sk-cart-stock-warn">Only {item.stock} left in stock</div>
                      ) : null}
                      <div className="sk-cart-row-controls">
                        <div className="sk-qty-control">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={item.quantity <= 1}
                            onClick={() => changeQty(item, item.quantity - 1)}
                          >
                            −
                          </button>
                          <input
                            aria-label={`Quantity for ${item.productName}`}
                            type="number"
                            min="1"
                            max={item.stock}
                            value={item.quantity}
                            onChange={(event) => changeQty(item, Number(event.target.value))}
                          />
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={item.quantity >= item.stock}
                            onClick={() => changeQty(item, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="sk-cart-remove"
                          onClick={() => handleRemove(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="sk-orders-row-price" role="cell">
                    <div className="sk-cart-unit">{formatPrice(item.unitPrice)} each</div>
                    <strong>{formatPrice(item.lineTotal)}</strong>
                  </div>

                  <div className="sk-orders-row-status is-info" role="cell">
                    <div className="sk-orders-status-title">
                      <span className="sk-orders-status-dot" aria-hidden="true" />
                      In cart
                    </div>
                    <p>Qty {item.quantity} · Ready for COD checkout</p>
                    <Link className="sk-orders-status-link" to={`/products/${item.productId}`}>
                      View product
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <aside className="sk-cart-summary sk-cart-summary-panel">
              <h2 className="h5">Order summary</h2>
              <div className="d-flex justify-content-between mb-2">
                <span>Items</span>
                <span>{cart.itemCount}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <button
                type="button"
                className="btn btn-sk-primary w-100"
                onClick={() => navigate('/checkout')}
              >
                Checkout
              </button>
              <Link className="btn btn-sk-outline w-100 mt-2" to="/products">
                Continue shopping
              </Link>
            </aside>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default Cart;
