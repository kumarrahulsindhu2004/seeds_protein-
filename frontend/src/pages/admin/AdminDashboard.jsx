import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminFetchCategories, adminFetchProducts, resolveMediaUrl } from '../../api/client';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([adminFetchProducts(), adminFetchCategories()])
      .then(([productData, categoryData]) => {
        if (!active) return;
        setProducts(productData || []);
        setCategories(categoryData || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const activeCount = products.filter((item) => item.active).length;
    const hiddenCount = products.length - activeCount;
    const variantCount = products.reduce((sum, item) => sum + (item.variants?.length || 0), 0);
    return {
      products: products.length,
      active: activeCount,
      hidden: hiddenCount,
      categories: categories.length,
      variants: variantCount,
    };
  }, [products, categories]);

  const recent = products.slice(0, 6);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
        </div>
        <div className="d-flex gap-2">
          <Link className="btn btn-sk-outline btn-sm" to="/admin/orders">
            Orders
          </Link>
          <Link className="btn btn-sk-outline btn-sm" to="/admin/customers">
            Customers
          </Link>
          <Link className="btn btn-sk-outline btn-sm" to="/admin/categories">
            Manage categories
          </Link>
          <Link className="btn btn-sk-primary btn-sm" to="/admin/products/new">
            Add product
          </Link>
        </div>
      </div>

      {loading ? <p className="text-muted">Loading…</p> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}

      {!loading && !error ? (
        <>
          <div className="admin-stat-grid">
            <div className="admin-stat-card">
              <span>Products</span>
              <strong>{stats.products}</strong>
            </div>
            <div className="admin-stat-card">
              <span>Visible</span>
              <strong>{stats.active}</strong>
            </div>
            <div className="admin-stat-card">
              <span>Hidden</span>
              <strong>{stats.hidden}</strong>
            </div>
            <div className="admin-stat-card">
              <span>Categories / Variants</span>
              <strong>
                {stats.categories} / {stats.variants}
              </strong>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-panel-body">
              <h2 className="h5 mb-3">Recent products</h2>
              <div className="table-responsive">
                <table className="table admin-table align-middle">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Variants</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {product.imageUrl ? (
                              <img
                                className="admin-thumb"
                                src={resolveMediaUrl(product.imageUrl)}
                                alt=""
                              />
                            ) : (
                              <span className="admin-thumb-fallback">
                                <i className="bi bi-image" />
                              </span>
                            )}
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td>{product.categoryName}</td>
                        <td>{product.variants?.length || 0}</td>
                        <td>
                          <span className={`admin-badge ${product.active ? 'on' : 'off'}`}>
                            {product.active ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td className="text-end">
                          <Link className="btn btn-sm btn-outline-secondary" to={`/admin/products/${product.id}`}>
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default AdminDashboard;
