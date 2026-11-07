import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchOrders, resolveMediaUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ORDER_STATUSES, formatDate, formatOrderStatus, formatPrice } from '../utils/orderLabels';

const STAGE_OPTIONS = [
  { value: '', label: 'All stages', statuses: null },
  { value: 'ON_THE_WAY', label: 'On the way', statuses: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'] },
  ...ORDER_STATUSES.map((status) => ({
    value: status.value,
    label: status.label,
    statuses: [status.value],
  })),
];

function getStatusMeta(order) {
  const status = order.status;
  const when = formatDate(order.createdAt);
  if (status === 'DELIVERED') {
    return {
      tone: 'success',
      title: `Delivered on ${when}`,
      detail: 'Your item has been delivered',
    };
  }
  if (status === 'CANCELLED') {
    return {
      tone: 'danger',
      title: `Cancelled on ${when}`,
      detail: 'Your order was cancelled',
    };
  }
  if (status === 'SHIPPED') {
    return {
      tone: 'info',
      title: `Shipped on ${when}`,
      detail: 'Your item is on the way',
    };
  }
  if (status === 'PROCESSING' || status === 'CONFIRMED') {
    return {
      tone: 'info',
      title: `${formatOrderStatus(status)} · ${when}`,
      detail: 'Your order is being prepared',
    };
  }
  return {
    tone: 'muted',
    title: `Placed on ${when}`,
    detail: 'Your order has been placed',
  };
}

function Orders() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchOrders()
      .then((data) => {
        if (active) {
          setOrders(data || []);
          setError('');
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
  }, [isAuthenticated]);

  const selectedStage = STAGE_OPTIONS.find((option) => option.value === stageFilter) || STAGE_OPTIONS[0];

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = [];
    orders.forEach((order) => {
      if (selectedStage.statuses && !selectedStage.statuses.includes(order.status)) {
        return;
      }
      (order.items || []).forEach((item) => {
        const haystack = [
          order.orderNumber,
          item.productName,
          item.categoryName,
          item.weightLabel,
          formatOrderStatus(order.status),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (query && !haystack.includes(query)) {
          return;
        }
        list.push({ order, item });
      });
    });
    return list;
  }, [orders, search, selectedStage]);

  if (!isAuthenticated) {
    return (
      <section className="sk-orders-page" aria-label="My orders">
        <div className="sk-orders-container text-center">
          <h1 className="sk-section-title">My orders</h1>
          <p className="sk-section-subtitle mx-auto mb-4">Login to see your order history.</p>
          <Link className="btn btn-sk-primary" to="/login" state={{ from: location.pathname }}>
            Login to continue
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sk-orders-page" aria-label="My orders">
      <div className="sk-orders-container">
        <div className="sk-orders-toolbar">
          <form
            className="sk-orders-search"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <label className="visually-hidden" htmlFor="ordersSearch">
              Search your orders
            </label>
            <input
              id="ordersSearch"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your orders here"
            />
            <button type="submit">Search</button>
          </form>

          <div className="sk-orders-stage-filter">
            <label className="visually-hidden" htmlFor="ordersStageFilter">
              Filter by stage
            </label>
            <select
              id="ordersStageFilter"
              value={stageFilter}
              onChange={(event) => setStageFilter(event.target.value)}
            >
              {STAGE_OPTIONS.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? <div className="alert alert-danger">{error}</div> : null}
        {loading ? <p className="text-muted">Loading orders…</p> : null}

        {!loading && rows.length === 0 ? (
          <div className="sk-orders-empty">
            <p className="mb-3">
              {orders.length === 0
                ? 'You have not placed an order yet.'
                : 'No orders match your search or filter.'}
            </p>
            {orders.length === 0 ? (
              <Link className="btn btn-sk-primary" to="/products">
                Browse products
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-sk-outline"
                onClick={() => {
                  setStageFilter('');
                  setSearch('');
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : null}

        <div className="sk-orders-table" role="table" aria-label="Orders">
          {rows.map(({ order, item }) => {
            const status = getStatusMeta(order);
            return (
              <article key={`${order.id}-${item.id}`} className="sk-orders-row" role="row">
                <div className="sk-orders-row-product" role="cell">
                  <div className="sk-orders-thumb">
                    {item.imageUrl ? (
                      <img src={resolveMediaUrl(item.imageUrl)} alt={item.productName} />
                    ) : (
                      <i className="bi bi-box" aria-hidden="true" />
                    )}
                  </div>
                  <div className="sk-orders-product-meta">
                    <Link className="sk-orders-product-name" to={`/user/orders/${order.id}`}>
                      {item.productName}
                    </Link>
                    <div className="sk-orders-product-attrs">
                      {item.categoryName ? `${item.categoryName} · ` : ''}
                      {item.weightLabel} · Qty {item.quantity}
                    </div>
                    <div className="sk-orders-product-order">Order {order.orderNumber}</div>
                  </div>
                </div>

                <div className="sk-orders-row-price" role="cell">
                  {formatPrice(item.lineTotal)}
                </div>

                <div className={`sk-orders-row-status is-${status.tone}`} role="cell">
                  <div className="sk-orders-status-title">
                    <span className="sk-orders-status-dot" aria-hidden="true" />
                    {status.title}
                  </div>
                  <p>{status.detail}</p>
                    <Link className="sk-orders-status-link" to={`/user/orders/${order.id}`}>
                      View order details
                    </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Orders;
