import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createAddress, fetchAddresses, placeOrder } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const emptyAddress = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
  isDefault: true,
};

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function formatAddress(address) {
  return [
    address.addressLine1,
    address.addressLine2,
    `${address.city}, ${address.state} ${address.pincode}`,
  ]
    .filter(Boolean)
    .join(', ');
}

function Checkout() {
  const { isAuthenticated } = useAuth();
  const { cart, loading, refreshCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [showForm, setShowForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const unavailable = useMemo(
    () => cart.items.some((item) => !item.available),
    [cart.items],
  );

  async function loadAddresses() {
    const data = await fetchAddresses();
    const list = data || [];
    setAddresses(list);
    setSelectedId((current) => {
      if (current && list.some((item) => item.id === current)) {
        return current;
      }
      const preferred = list.find((item) => item.isDefault) || list[0];
      return preferred?.id ?? null;
    });
    setShowForm(list.length === 0);
  }

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    loadAddresses().catch((err) => {
      setError(err.message || 'Could not load addresses');
    });
  }, [isAuthenticated]);

  async function saveAddress(event) {
    event.preventDefault();
    setSavingAddress(true);
    setError('');
    try {
      const created = await createAddress({
        ...addressForm,
        addressLine2: addressForm.addressLine2 || null,
        landmark: addressForm.landmark || null,
        isDefault: Boolean(addressForm.isDefault) || addresses.length === 0,
      });
      setAddressForm(emptyAddress);
      await loadAddresses();
      setSelectedId(created.id);
      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Could not save address');
    } finally {
      setSavingAddress(false);
    }
  }

  async function handlePlaceOrder() {
    if (!selectedId) {
      setError('Select a delivery address');
      return;
    }
    setPlacing(true);
    setError('');
    try {
      const order = await placeOrder(selectedId);
      await refreshCart();
      navigate(`/user/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Could not place order');
      await refreshCart();
    } finally {
      setPlacing(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <section className="sk-section">
        <div className="sk-container text-center">
          <h1 className="sk-section-title">Checkout</h1>
          <p className="sk-section-subtitle mx-auto mb-4">Login to place your Cash on Delivery order.</p>
          <Link className="btn btn-sk-primary" to="/login" state={{ from: location.pathname }}>
            Login to continue
          </Link>
        </div>
      </section>
    );
  }

  if (!loading && cart.items.length === 0) {
    return (
      <section className="sk-section">
        <div className="sk-container text-center">
          <h1 className="sk-section-title">Checkout</h1>
          <p className="sk-section-subtitle mx-auto mb-4">Your cart is empty. Add a pack before placing an order.</p>
          <Link className="btn btn-sk-primary" to="/products">
            Browse products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sk-section">
      <div className="sk-container">
        <h1 className="sk-section-title">Checkout</h1>
        <p className="sk-section-subtitle mb-4">
          Choose a delivery address and confirm Cash on Delivery.
        </p>

        {error ? <div className="alert alert-danger">{error}</div> : null}
        {unavailable ? (
          <div className="alert alert-warning">
            Some items no longer have enough stock. Update your cart before placing the order.
          </div>
        ) : null}

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="sk-checkout-card mb-4">
              <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                <h2 className="h5 mb-0">Delivery address</h2>
                {addresses.length > 0 ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-sk-outline"
                    onClick={() => setShowForm((open) => !open)}
                  >
                    {showForm ? 'Cancel' : 'Add new address'}
                  </button>
                ) : null}
              </div>

              {addresses.length === 0 && !showForm ? (
                <p className="text-muted">Add a delivery address to continue.</p>
              ) : null}

              <div className="vstack gap-3">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`sk-address-choice${selectedId === address.id ? ' is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="checkout-address"
                      checked={selectedId === address.id}
                      onChange={() => setSelectedId(address.id)}
                    />
                    <span>
                      <strong>{address.fullName}</strong>
                      {address.isDefault ? (
                        <span className="badge text-bg-success ms-2">Default</span>
                      ) : null}
                      <div className="small text-muted">{formatAddress(address)}</div>
                      <div className="small text-muted">{address.phone}</div>
                    </span>
                  </label>
                ))}
              </div>

              {showForm ? (
                <form className="row g-3 mt-2" onSubmit={saveAddress}>
                  <div className="col-md-6">
                    <label className="form-label">Full name</label>
                    <input
                      className="form-control"
                      value={addressForm.fullName}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, fullName: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone</label>
                    <input
                      className="form-control"
                      value={addressForm.phone}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, phone: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Address line 1</label>
                    <input
                      className="form-control"
                      value={addressForm.addressLine1}
                      onChange={(event) =>
                        setAddressForm((current) => ({
                          ...current,
                          addressLine1: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Address line 2</label>
                    <input
                      className="form-control"
                      value={addressForm.addressLine2}
                      onChange={(event) =>
                        setAddressForm((current) => ({
                          ...current,
                          addressLine2: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">City</label>
                    <input
                      className="form-control"
                      value={addressForm.city}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, city: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">State</label>
                    <input
                      className="form-control"
                      value={addressForm.state}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, state: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Pincode</label>
                    <input
                      className="form-control"
                      value={addressForm.pincode}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, pincode: event.target.value }))
                      }
                      required
                      pattern="[1-9][0-9]{5}"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Landmark</label>
                    <input
                      className="form-control"
                      value={addressForm.landmark}
                      onChange={(event) =>
                        setAddressForm((current) => ({ ...current, landmark: event.target.value }))
                      }
                    />
                  </div>
                  <div className="col-12">
                    <button className="btn btn-sk-primary" type="submit" disabled={savingAddress}>
                      {savingAddress ? 'Saving…' : 'Save address'}
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            <div className="sk-checkout-card">
              <h2 className="h5 mb-3">Payment</h2>
              <label className="sk-address-choice is-selected">
                <input type="radio" name="payment" checked readOnly />
                <span>
                  <strong>Cash on Delivery</strong>
                  <div className="small text-muted">Pay in cash when your order arrives. No online payment.</div>
                </span>
              </label>
            </div>
          </div>

          <div className="col-lg-4">
            <aside className="sk-cart-summary">
              <h2 className="h5">Order summary</h2>
              {loading ? <p className="text-muted">Loading cart…</p> : null}
              <div className="vstack gap-3 mb-3">
                {cart.items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between gap-3 small">
                    <div>
                      <div className="fw-semibold">{item.productName}</div>
                      <div className="text-muted">
                        {item.weightLabel} × {item.quantity}
                      </div>
                    </div>
                    <div className="fw-semibold">{formatPrice(item.lineTotal)}</div>
                  </div>
                ))}
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Items</span>
                <span>{cart.itemCount}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>Total</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <button
                type="button"
                className="btn btn-sk-primary w-100"
                disabled={placing || !selectedId || unavailable || cart.items.length === 0}
                onClick={handlePlaceOrder}
              >
                {placing ? 'Placing order…' : 'Place Order'}
              </button>
              <Link className="btn btn-sk-outline w-100 mt-2" to="/user/cart">
                Back to cart
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
