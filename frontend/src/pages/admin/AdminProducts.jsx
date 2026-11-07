import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  adminFetchProducts,
  adminToggleProductActive,
  getLowestVariant,
  toCardProduct,
} from '../../api/client';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await adminFetchProducts();
      setProducts((data || []).map(toCardProduct));
    } catch (err) {
      setError(err.message || 'Could not load products');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => {
    const names = new Set(products.map((product) => product.categoryName).filter(Boolean));
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      if (categoryFilter && product.categoryName !== categoryFilter) {
        return false;
      }
      if (statusFilter === 'visible' && !product.active) {
        return false;
      }
      if (statusFilter === 'hidden' && product.active) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [product.name, product.description, product.categoryName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [products, search, categoryFilter, statusFilter]);

  async function toggleActive(id) {
    setBusyId(id);
    setError('');
    try {
      await adminToggleProductActive(id);
      await load();
    } catch (err) {
      setError(err.message || 'Could not update visibility');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div />
        <Link className="btn btn-sk-primary" to="/admin/products/new">
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Add product
        </Link>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="admin-panel">
        <div className="admin-panel-body">
          <div className="admin-products-toolbar">
            <form
              className="admin-products-search"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              <label className="visually-hidden" htmlFor="adminProductSearch">
                Search products
              </label>
              <input
                id="adminProductSearch"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by product name"
              />
            </form>

            <label className="visually-hidden" htmlFor="adminCategoryFilter">
              Filter by category
            </label>
            <select
              id="adminCategoryFilter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <label className="visually-hidden" htmlFor="adminStatusFilter">
              Filter by status
            </label>
            <select
              id="adminStatusFilter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">All status</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          {!loading ? (
            <p className="admin-products-count">
              {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} found
            </p>
          ) : null}

          {loading ? <p className="text-muted mb-0">Loading products…</p> : null}
          {!loading ? (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>From price</th>
                    <th>Variants</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const lowest = getLowestVariant(product);
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {product.imageUrl ? (
                              <img className="admin-thumb" src={product.imageUrl} alt="" />
                            ) : (
                              <span className="admin-thumb-fallback">
                                <i className="bi bi-image" />
                              </span>
                            )}
                            <div>
                              <div className="fw-semibold">{product.name}</div>
                              <div className="small text-muted text-truncate" style={{ maxWidth: 220 }}>
                                {product.description || 'No description'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{product.categoryName}</td>
                        <td>{lowest ? formatPrice(lowest.price) : '—'}</td>
                        <td>{product.variants.length}</td>
                        <td>
                          <span className={`admin-badge ${product.active ? 'on' : 'off'}`}>
                            {product.active ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-actions">
                            <Link
                              className="btn btn-sm btn-outline-secondary"
                              to={`/admin/products/${product.id}`}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              disabled={busyId === product.id}
                              onClick={() => toggleActive(product.id)}
                            >
                              {product.active ? 'Hide' : 'Show'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {products.length === 0 ? (
                <p className="text-muted mb-0">No products yet. Create the first one.</p>
              ) : null}
              {products.length > 0 && filteredProducts.length === 0 ? (
                <p className="text-muted mb-0">No products match your search or filters.</p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default AdminProducts;
