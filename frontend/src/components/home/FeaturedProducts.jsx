import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts, toCardProduct } from '../../api/client';
import FeaturedProductCard from './FeaturedProductCard';

const preferredNames = [
  'Almond Protein Bar',
  'Berry Protein Bar',
  'Chia Seeds',
  'Cocoa Protein Bar',
];

const preferredIds = [8, 9, 1, 7];

function pickFeatured(products) {
  const list = products || [];
  const selected = [];
  const used = new Set();

  preferredIds.forEach((id) => {
    const match = list.find((product) => Number(product.id) === id && !used.has(product.id));
    if (match) {
      selected.push(match);
      used.add(match.id);
    }
  });

  preferredNames.forEach((name) => {
    if (selected.length >= 4) {
      return;
    }
    const match = list.find(
      (product) => product.name.toLowerCase() === name.toLowerCase() && !used.has(product.id),
    );
    if (match) {
      selected.push(match);
      used.add(match.id);
    }
  });

  for (const product of list) {
    if (selected.length >= 4) {
      break;
    }
    if (!used.has(product.id)) {
      selected.push(product);
      used.add(product.id);
    }
  }

  return selected.slice(0, 4);
}

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProducts({ sort: 'name_asc' });
        if (!active) {
          return;
        }
        setProducts(pickFeatured(data).map(toCardProduct));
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
  }, []);

  return (
    <section className="sk-featured sk-section" aria-labelledby="featured-heading">
      <div className="sk-container">
        <header className="sk-featured-header">
          <div>
            <p className="sk-eyebrow mb-0">Popular picks</p>
            <h2 id="featured-heading" className="sk-section-title">
              Featured Products
            </h2>
            <p className="sk-section-subtitle mb-0">Everyday nutrition, made simple.</p>
          </div>
          <Link className="btn btn-sk-outline sk-featured-all" to="/products">
            View All Products →
          </Link>
        </header>

        {loading ? <p className="text-muted mb-0">Loading products…</p> : null}

        {error ? (
          <div className="alert alert-warning" role="alert">
            {error}. Make sure the Spring Boot API is running on port 8080.
          </div>
        ) : null}

        {!loading && !error && products.length === 0 ? (
          <p className="text-muted mb-0">No products available yet.</p>
        ) : null}

        <div className="row g-3 g-md-4">
          {products.map((product) => (
            <div className="col-6 col-xl-3" key={product.id}>
              <FeaturedProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
