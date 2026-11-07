import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function UserLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/user/profile' }} />;
  }

  return (
    <section className="sk-user-section">
      <div className="account-layout account-layout-solo">
        <div className="account-content" role="main">
          <Outlet />
        </div>
      </div>
    </section>
  );
}

export default UserLayout;
