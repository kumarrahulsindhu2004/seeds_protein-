import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminFetchOrders } from '../../api/client';
import { ORDER_STATUSES, formatCodStatus, formatDate, formatOrderStatus, formatPrice } from '../../utils/orderLabels';

const STATUS_FILTERS = [{ value: '', label: 'All' }, ...ORDER_STATUSES];
const STATUS_ROW_ONE = STATUS_FILTERS.slice(0, 4);
const STATUS_ROW_TWO = STATUS_FILTERS.slice(4);

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    adminFetchOrders()
      .then((data) => {
        if (active) {
          setOrders(data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load orders');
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
  }, []);

  const statusCounts = useMemo(() => {
    const counts = { '': orders.length };
    ORDER_STATUSES.forEach((status) => {
      counts[status.value] = 0;
    });
    orders.forEach((order) => {
      counts[order.status] = (counts[order.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        formatOrderStatus(order.status),
        formatCodStatus(order.paymentStatus),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [orders, statusFilter, search]);

  function renderStatusCard(status) {
    const active = statusFilter === status.value;
    return (
      <button
        key={status.value || 'all'}
        type="button"
        className={`admin-status-card${active ? ' is-active' : ''}`}
        aria-pressed={active}
        onClick={() => setStatusFilter(status.value)}
      >
        <span>{status.label}</span>
        <strong>{statusCounts[status.value] || 0}</strong>
      </button>
    );
  }

  return (
    <div>
      <div className="admin-status-board" aria-label="Track orders by status">
        <div className="admin-status-row" role="group" aria-label="All, placed, confirmed, and processing">
          {STATUS_ROW_ONE.map(renderStatusCard)}
        </div>
        <div className="admin-status-row" role="group" aria-label="Shipped, delivered, and cancelled">
          {STATUS_ROW_TWO.map(renderStatusCard)}
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <form
        className="admin-order-search"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label className="visually-hidden" htmlFor="adminOrderSearch">
          Search orders
        </label>
        <input
          id="adminOrderSearch"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by order number, customer, or email"
        />
      </form>

      {loading ? <p className="text-muted mb-0">Loading orders…</p> : null}
      {!loading && orders.length === 0 ? (
        <p className="text-muted mb-0">No orders yet.</p>
      ) : null}
      {!loading && orders.length > 0 && visibleOrders.length === 0 ? (
        <p className="text-muted mb-0">
          {search.trim() ? 'No orders match your search.' : 'No orders in this status.'}
        </p>
      ) : null}
      {!loading && visibleOrders.length > 0 ? (
        <div className="admin-panel admin-orders-panel">
          <table className="table admin-table admin-orders-table align-middle mb-0">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Placed</th>
                <th>Total</th>
                <th>Status</th>
                <th>COD</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Order">
                    <strong className="admin-orders-number">{order.orderNumber}</strong>
                    <div className="admin-orders-sub">{order.itemCount} item(s)</div>
                  </td>
                  <td data-label="Customer">
                    <div>{order.customerName || '—'}</div>
                    <div className="admin-orders-sub">{order.customerEmail}</div>
                  </td>
                  <td data-label="Placed">{formatDate(order.createdAt)}</td>
                  <td data-label="Total">{formatPrice(order.total)}</td>
                  <td data-label="Status">
                    <span className={`admin-badge ${order.status === 'CANCELLED' ? 'off' : 'on'}`}>
                      {formatOrderStatus(order.status)}
                    </span>
                  </td>
                  <td data-label="COD">{formatCodStatus(order.paymentStatus)}</td>
                  <td data-label="Action">
                    <Link className="admin-row-action" to={`/admin/orders/${order.id}`}>
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export default AdminOrders;
