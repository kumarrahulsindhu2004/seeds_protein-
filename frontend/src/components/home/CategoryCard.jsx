import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../../api/client';

function fallbackImage(category) {
  const key = String(category.slug || category.name || '').toLowerCase();
  if (key.includes('protein') || key.includes('protain')) {
    return '/Protain_bar.png';
  }
  if (key.includes('snack')) {
    return '/Snacks.png';
  }
  if (key.includes('seed')) {
    return '/Seeds.png';
  }
  return null;
}

function CategoryCard({ category }) {
  const src = resolveMediaUrl(category.imageUrl) || fallbackImage(category);

  return (
    <article className="sk-category-card">
      <div className="sk-category-media sk-category-media-photo">
        {src ? (
          <img src={src} alt={category.name} loading="lazy" />
        ) : (
          <div
            className="sk-category-media-fallback"
            role="img"
            aria-label={`${category.name} category visual`}
          />
        )}
      </div>

      <div className="sk-category-body">
        <h3>{category.name}</h3>
        <p>{category.description}</p>
        <Link className="btn btn-sk-primary sk-category-cta" to={category.to}>
          {category.cta}
        </Link>
      </div>
    </article>
  );
}

export default CategoryCard;
