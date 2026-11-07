import { useEffect, useState } from 'react';
import { fetchCategories } from '../../api/client';
import CategoryCard from './CategoryCard';

const preferredOrder = ['protein-bars', 'seeds', 'snacks'];

const categoryCopy = {
  'protein-bars': {
    description: 'Protein bars in convenient pantry sizes.',
    cta: 'Shop Protein Bars →',
  },
  seeds: {
    description: 'Whole seeds packed for everyday meals.',
    cta: 'Shop Seeds →',
  },
  snacks: {
    description: 'Savory and sweet options for snack time.',
    cta: 'Explore Snacks →',
  },
};

const fallbackCategories = [
  {
    id: 'protein-bars',
    slug: 'protein-bars',
    name: 'Protein Bars',
    description: categoryCopy['protein-bars'].description,
    cta: categoryCopy['protein-bars'].cta,
    to: '/products?category=protein-bars',
  },
  {
    id: 'seeds',
    slug: 'seeds',
    name: 'Seeds',
    description: categoryCopy.seeds.description,
    cta: categoryCopy.seeds.cta,
    to: '/products?category=seeds',
  },
];

function toSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-');
}

function normalizeCategory(category) {
  const slug = toSlug(category.name);
  const copy = categoryCopy[slug] || {
    description: category.description || 'Choose quality nutrition for everyday use.',
    cta: `Shop ${category.name} →`,
  };

  return {
    id: category.id,
    slug,
    name: category.name,
    description: category.description || copy.description,
    cta: copy.cta,
    imageUrl: category.imageUrl || '',
    to: `/products?category=${slug}`,
  };
}

function sortCategories(list) {
  return [...list].sort((a, b) => {
    const ai = preferredOrder.indexOf(a.slug);
    const bi = preferredOrder.indexOf(b.slug);
    const aRank = ai === -1 ? preferredOrder.length : ai;
    const bRank = bi === -1 ? preferredOrder.length : bi;
    return aRank - bRank;
  });
}

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (!active) {
          return;
        }
        if (!data?.length) {
          setCategories(fallbackCategories);
          setError('');
          return;
        }
        setCategories(sortCategories(data.map(normalizeCategory)));
        setError('');
      })
      .catch(() => {
        if (active) {
          setCategories(fallbackCategories);
          setError('Could not load categories from the API. Showing available defaults.');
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

  return (
    <section id="categories" className="sk-categories sk-section" aria-labelledby="category-heading">
      <div className="sk-container">
        <header className="sk-section-header text-center mx-auto">
          <p className="sk-eyebrow mb-0">Browse our collection</p>
          <h2 id="category-heading" className="sk-section-title">
            Shop by Category
          </h2>
          <p className="sk-section-subtitle mx-auto">
            Choose what fits your everyday nutrition.
          </p>
        </header>

        {loading ? <p className="text-center text-muted">Loading categories…</p> : null}
        {error ? (
          <p className="text-center text-muted small mb-3" role="status">
            {error}
          </p>
        ) : null}

        {!loading && categories.length === 0 ? (
          <p className="text-center text-muted mb-0">No categories available yet.</p>
        ) : null}

        <div className={`row g-4 justify-content-center${loading ? ' opacity-50' : ''}`}>
          {categories.map((category) => (
            <div
              className={
                categories.length >= 3
                  ? 'col-md-6 col-xl-4'
                  : categories.length === 2
                    ? 'col-md-6'
                    : 'col-md-8 col-lg-6'
              }
              key={category.id}
            >
              <CategoryCard category={category} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategorySection;
