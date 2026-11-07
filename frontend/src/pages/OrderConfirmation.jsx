import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import OrderStageTimeline from '../components/orders/OrderStageTimeline';
import { fetchOrder, resolveMediaUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCodStatus, formatDate, formatOrderStatus, formatPrice } from '../utils/orderLabels';

function OrderConfirmation() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchOrder(id)
      .then((data) => {
        if (active) {
          setOrder(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setOrder(null);
          setError(err.message || 'Order not found');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <section className="sk-section">
        <div className="sk-container text-center">
          <h1 className="sk-section-title">Order</h1>
          <p className="sk-section-subtitle mx-auto mb-4">Login to view this order.</p>
          <Link className="btn btn-sk-primary" to="/login" state={{ from: `/user/orders/${id}` }}>
            Login
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="sk-section">
        <div className="sk-container">
          <p className="text-muted mb-0">Loading order…</p>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="sk-section">
        <div className="sk-container text-center">
          <h1 className="sk-section-title">Order not found</h1>
          <p className="sk-section-subtitle mx-auto mb-4">{error || 'This order is unavailable.'}</p>
          <Link className="btn btn-sk-primary" to="/products">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  const address = order.shippingAddress;

  return (
    <section className="sk-orders-page">
      <div className="sk-orders-container">
        <div className="sk-confirm-hero mb-4">
          <div className="sk-confirm-icon" aria-hidden="true">
            <i className="bi bi-check-lg" />
          </div>
          <h1 className="sk-section-title mb-2">
            {order.status === 'PENDING' ? 'Order placed' : 'Order details'}
          </h1>
          <p className="sk-section-subtitle mx-auto mb-0">
            Status: {formatOrderStatus(order.status)} · COD {formatCodStatus(order.paymentStatus)}
          </p>
        </div>

        <div className="sk-checkout-card mb-4">
          <OrderStageTimeline order={order} />
          <div className="sk-order-delivery">
            <h2>Delivery to</h2>
            <strong>{address.fullName}</strong>
            <div className="sk-order-delivery-meta">
              {address.addressLine1}
              {address.addressLine2 ? (
                <>
                  <br />
                  {address.addressLine2}
                </>
              ) : null}
              <br />
              {address.city}, {address.state} {address.pincode}
              <br />
              {address.phone}
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="sk-checkout-card mb-4">
              <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                <div>
                  <div className="text-muted small">Order number</div>
                  <strong>{order.orderNumber}</strong>
                </div>
                <div>
                  <div className="text-muted small">Placed on</div>
                  <strong>{formatDate(order.createdAt)}</strong>
                </div>
                <div>
                  <div className="text-muted small">Payment</div>
                  <strong>Cash on Delivery</strong>
                  <div className="small text-muted">{formatCodStatus(order.paymentStatus)}</div>
                </div>
                <div>
                  <div className="text-muted small">Status</div>
                  <strong>{formatOrderStatus(order.status)}</strong>
                </div>
              </div>
              <div className="vstack gap-3 mt-2">
                {order.items.map((item) => (
                  <article key={item.id} className="sk-cart-item">
                    <div className="sk-cart-thumb">
                      {item.imageUrl ? (
                        <img src={resolveMediaUrl(item.imageUrl)} alt={item.productName} />
                      ) : (
                        <i className="bi bi-box" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <div className="sk-cart-name">{item.productName}</div>
                      <div className="small text-muted">
                        {item.categoryName} · {item.weightLabel} × {item.quantity}
                      </div>
                    </div>
                    <div className="fw-bold">{formatPrice(item.lineTotal)}</div>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <aside className="sk-cart-summary">
              <h2 className="h5">Amount to pay</h2>
              <div className="d-flex justify-content-between mb-2">
                <span>Items</span>
                <span>{order.itemCount}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>COD total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <Link className="btn btn-sk-primary w-100" to="/user/orders">
                My orders
              </Link>
              <Link className="btn btn-sk-outline w-100 mt-2" to="/products">
                Continue shopping
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrderConfirmation;
