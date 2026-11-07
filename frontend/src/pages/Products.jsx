import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchProducts, toCardProduct } from '../api/client';
import ProductCard from '../components/home/ProductCard';
import '../styles/products.css';

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'name_asc');

  const selectedCategory = searchParams.get('category') || '';

  const categoryId = useMemo(() => {
    if (!selectedCategory) {
      return null;
    }
    const byId = categories.find((item) => String(item.id) === selectedCategory);
    if (byId) {
      return byId.id;
    }
    const byName = categories.find(
      (item) => item.name.toLowerCase().replace(/\s+/g, '-') === selectedCategory.toLowerCase(),
    );
    return byName?.id ?? null;
  }, [categories, selectedCategory]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProducts({
          categoryId,
          search: searchParams.get('search') || undefined,
          sort,
        });
        if (active) {
          setProducts((data || []).map(toCardProduct));
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load products');
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [categoryId, searchParams, sort]);

  function updateFilters(next) {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    setSearchParams(params);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateFilters({ search: search.trim(), sort });
  }

  function isCategoryActive(category) {
    if (!category) {
      return !selectedCategory;
    }
    if (selectedCategory === String(category.id)) {
      return true;
    }
    return (
      selectedCategory.toLowerCase() === category.name.toLowerCase().replace(/\s+/g, '-')
    );
  }

  const categorySelectValue = useMemo(() => {
    if (!selectedCategory) {
      return '';
    }
    const byId = categories.find((item) => String(item.id) === selectedCategory);
    if (byId) {
      return String(byId.id);
    }
    const byName = categories.find(
      (item) => item.name.toLowerCase().replace(/\s+/g, '-') === selectedCategory.toLowerCase(),
    );
    return byName ? String(byName.id) : '';
  }, [categories, selectedCategory]);

  return (
    <section className="sk-products-page" aria-label="Products">
      <div className="sk-products-container">
        <div className="sk-products-toolbar">
          <form className="sk-products-search" onSubmit={handleSearchSubmit}>
            <label className="visually-hidden" htmlFor="productSearch">
              Search by product name
            </label>
            <input
              id="productSearch"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by product name"
            />
            <button type="submit">Search</button>
          </form>

          <div className="sk-products-chips" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`sk-products-chip${!selectedCategory ? ' is-active' : ''}`}
              aria-pressed={!selectedCategory}
              onClick={() => updateFilters({ category: '', sort })}
            >
              All products
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`sk-products-chip${isCategoryActive(category) ? ' is-active' : ''}`}
                aria-pressed={isCategoryActive(category)}
                onClick={() => updateFilters({ category: String(category.id), sort })}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="sk-products-filters">
            <div className="sk-products-category">
              <label className="visually-hidden" htmlFor="categoryFilter">
                Category
              </label>
              <select
                id="categoryFilter"
                className="sk-products-chip-select"
                value={categorySelectValue}
                onChange={(event) => updateFilters({ category: event.target.value, sort })}
              >
                <option value="">All products</option>
                {categories.map((category) => (
                  <option key={category.id} value={String(category.id)}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sk-products-sort">
              <label className="visually-hidden" htmlFor="sortFilter">
                Sort
              </label>
              <select
                id="sortFilter"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  updateFilters({
                    category: selectedCategory,
                    search: searchParams.get('search') || '',
                    sort: event.target.value,
                  });
                }}
              >
                <option value="name_asc">Name A–Z</option>
                <option value="name_desc">Name Z–A</option>
                <option value="price_asc">Price low to high</option>
                <option value="price_desc">Price high to low</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? <p className="sk-products-status">Loading products…</p> : null}
        {error ? (
          <div className="alert alert-warning" role="alert">
            {error}. Start the backend with <code>.\mvnw.cmd spring-boot:run</code>.
          </div>
        ) : null}

        {!loading && !error ? (
          <p className="sk-products-count">{products.length} product(s) found</p>
        ) : null}

        <div className="sk-products-grid">
          {products.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Products;
