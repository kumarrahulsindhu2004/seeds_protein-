import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminFetchOrder, adminUpdateCodStatus, adminUpdateOrderStatus, resolveMediaUrl } from '../../api/client';
import {
  COD_STATUSES,
  ORDER_STATUSES,
  formatCodStatus,
  formatDate,
  formatOrderStatus,
  formatPrice,
} from '../../utils/orderLabels';

function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setOrder(await adminFetchOrder(id));
    } catch (err) {
      setOrder(null);
      setError(err.message || 'Order not found');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function changeStatus(status) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const updated = await adminUpdateOrderStatus(id, status);
      setOrder(updated);
      setMessage('Order status updated');
    } catch (err) {
      setError(err.message || 'Could not update status');
    } finally {
      setBusy(false);
    }
  }

  async function changeCod(paymentStatus) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const updated = await adminUpdateCodStatus(id, paymentStatus);
      setOrder(updated);
      setMessage('COD status updated');
    } catch (err) {
      setError(err.message || 'Could not update COD status');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="text-muted">Loading order…</p>;
  }

  if (error && !order) {
    return (
      <div>
        <div className="alert alert-danger">{error}</div>
        <Link className="btn btn-sk-outline" to="/admin/orders">
          Back to orders
        </Link>
      </div>
    );
  }

  const address = order.shippingAddress || {};
  const codValue = order.paymentStatus === 'PAID' ? 'COLLECTED' : order.paymentStatus;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>{order.orderNumber}</h1>
          <p>
            {formatDate(order.createdAt)} · {order.customerName} · {order.customerEmail}
          </p>
        </div>
        <Link className="btn btn-sk-outline" to="/admin/orders">
          All orders
        </Link>
      </div>

      {message ? <div className="alert alert-success">{message}</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="admin-form-grid">
        <div className="admin-panel">
          <div className="admin-panel-body">
            <h2 className="h5 mb-3">Items</h2>
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Pack</th>
                    <th>Qty</th>
                    <th>Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {item.imageUrl ? (
                            <img className="admin-thumb" src={resolveMediaUrl(item.imageUrl)} alt="" />
                          ) : (
                            <span className="admin-thumb-fallback">
                              <i className="bi bi-box" />
                            </span>
                          )}
                          <span>{item.productName}</span>
                        </div>
                      </td>
                      <td>{item.weightLabel}</td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-between fw-bold mt-3">
              <span>COD total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="vstack gap-3">
          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">Order status</h2>
              <p className="small text-muted">Current: {formatOrderStatus(order.status)}</p>
              <select
                className="form-select"
                value={order.status}
                disabled={busy}
                onChange={(event) => changeStatus(event.target.value)}
              >
                {ORDER_STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">COD collection</h2>
              <p className="small text-muted">Current: {formatCodStatus(order.paymentStatus)}</p>
              <select
                className="form-select"
                value={codValue === 'FAILED' ? 'PENDING' : codValue}
                disabled={busy}
                onChange={(event) => changeCod(event.target.value)}
              >
                {COD_STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">Delivery address</h2>
              <strong>{address.fullName}</strong>
              <div className="small text-muted">
                {address.addressLine1}
                {address.addressLine2 ? `, ${address.addressLine2}` : ''}
                <br />
                {address.city}, {address.state} {address.pincode}
                <br />
                {address.phone}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminOrderDetail;
