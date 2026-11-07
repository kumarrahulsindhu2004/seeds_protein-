import { useEffect, useMemo, useState } from 'react';
import { adminFetchCustomers } from '../../api/client';
import { formatDate } from '../../utils/orderLabels';

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminFetchCustomers()
      .then((data) => {
        if (active) {
          setCustomers(data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load customers');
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

  const withOrders = useMemo(
    () => customers.filter((customer) => Number(customer.orderCount) > 0).length,
    [customers],
  );

  return (
    <div>
      <div className="admin-summary-row">
        <div className="admin-summary-card">
          <span>Registered</span>
          <strong>{customers.length}</strong>
        </div>
        <div className="admin-summary-card">
          <span>With orders</span>
          <strong>{withOrders}</strong>
        </div>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="admin-panel admin-list-panel">
        <div className="admin-panel-body">
          {loading ? <p className="text-muted mb-0">Loading customers…</p> : null}
          {!loading && customers.length === 0 ? (
            <p className="text-muted mb-0">No registered customers yet.</p>
          ) : null}
          {!loading && customers.length > 0 ? (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <strong>{customer.name || '—'}</strong>
                        <div className="small text-muted">{customer.email}</div>
                      </td>
                      <td>{customer.phone || '—'}</td>
                      <td>{formatDate(customer.createdAt)}</td>
                      <td>{customer.orderCount ?? 0}</td>
                      <td>
                        <span className={`admin-badge ${customer.enabled ? 'on' : 'off'}`}>
                          {customer.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default AdminCustomers;
