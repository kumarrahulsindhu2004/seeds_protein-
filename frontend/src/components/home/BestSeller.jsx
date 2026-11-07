import { useState } from 'react';
import { Link } from 'react-router-dom';
import { bestSeller } from '../../data/products';

function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function BestSeller() {
  const [selectedId, setSelectedId] = useState(bestSeller.variants[1]?.id);
  const selected =
    bestSeller.variants.find((item) => item.id === selectedId) ||
    bestSeller.variants[0];
  const inStock = selected.stock > 0;

  return (
    <section className="sk-section pt-0" aria-labelledby="bestseller-heading">
      <div className="sk-container">
        <div className="sk-bestseller">
          <div
            className="sk-bestseller-media"
            role="img"
            aria-label={`${bestSeller.name} product image placeholder`}
          >
            <i className="bi bi-basket3" aria-hidden="true" />
          </div>

          <div className="sk-bestseller-content">
            <span className="sk-badge">BEST SELLER</span>
            <h2 id="bestseller-heading">{bestSeller.name}</h2>
            <p>{bestSeller.description}</p>

            <div className="sk-rating" aria-label={`Rated ${bestSeller.rating} out of 5`}>
              <i className="bi bi-star-fill" aria-hidden="true" />
              <i className="bi bi-star-fill" aria-hidden="true" />
              <i className="bi bi-star-fill" aria-hidden="true" />
              <i className="bi bi-star-fill" aria-hidden="true" />
              <i className="bi bi-star-half" aria-hidden="true" />
              <span>
                {bestSeller.rating} · {bestSeller.reviewHint}
              </span>
            </div>

            <div className="sk-weight-options" role="group" aria-label="Weight options">
              {bestSeller.variants.map((variant) => (
                <button
                  type="button"
                  key={variant.id}
                  className={`sk-weight-chip${variant.id === selected.id ? ' is-active' : ''}`}
                  onClick={() => setSelectedId(variant.id)}
                >
                  {variant.weightLabel}
                </button>
              ))}
            </div>

            <div className="sk-bestseller-price">
              <strong>{formatPrice(selected.price)}</strong>
              <span className={`sk-product-stock ${inStock ? 'in-stock' : 'out-stock'}`}>
                {inStock ? 'In stock' : 'Out of stock'}
              </span>
            </div>

            <Link className="btn btn-sk-primary" to={bestSeller.to}>
              View Product
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BestSeller;
