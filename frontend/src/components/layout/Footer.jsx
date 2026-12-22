import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories } from '../../api/client';

const fallbackCategories = [
  { id: 'seeds', name: 'Seeds', to: '/products?category=seeds' },
  { id: 'protein-bars', name: 'Protein Bars', to: '/products?category=protein-bars' },
];

function Footer() {
  const [categories, setCategories] = useState(fallbackCategories);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (!active || !data?.length) {
          return;
        }
        setCategories(
          data.map((category) => ({
            id: category.id,
            name: category.name,
            to: `/products?category=${category.id}`,
          })),
        );
      })
      .catch(() => {
        if (active) {
          setCategories(fallbackCategories);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="sk-footer">
      <div className="sk-container">
        <div className="row g-4">
          <div className="col-md-4 col-lg-3">
            <div className="sk-footer-brand">Intellimart</div>
            <p className="sk-footer-tag">Seeds &amp; Protein Bars</p>
            <p>
              Premium seeds and protein bars crafted for everyday energy and better nutrition.
            </p>
          </div>

          <div className="col-6 col-md-4 col-lg-3">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-3">
            <h3>Categories</h3>
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link to={category.to}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-md-12 col-lg-3">
            <h3>Customer</h3>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/user/profile">My Account</Link></li>
              <li><Link to="/user/orders">My Orders</Link></li>
              <li><Link to="/user/cart">Cart</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        <div className="sk-footer-bottom d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>© 2026 Intellimart. All rights reserved.</span>
          <span>COD available · Local delivery</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
