import React from 'react';
import{Link,useNavigate,useLocation}from 'react-router-dom';
import{useAuth}from '../context/AuthContext';
import './Navbar.css';
const Navbar=()=>{
  const{user,isAuthenticated,logout}=useAuth();
  const navigate=useNavigate();
  const location=useLocation();
  if(!isAuthenticated)return null;
  const isActive=(path)=>location.pathname===path?'active':'';
  const handleLogout=()=>{logout();navigate('/login');};
  return(
    <nav className='navbar'>
      <Link to={user?.role==='admin'?'/admin':'/dashboard'} className='navbar-brand'>
        <span>🍕</span>Pizza<span>Craft</span>
        {user?.role==='admin'&&<span className='admin-badge'>ADMIN</span>}
      </Link>
      <ul className='navbar-links'>
        {user?.role==='admin'?(
          <>
            <li><Link to='/admin' className={isActive('/admin')}>📊 Dashboard</Link></li>
            <li><Link to='/admin/inventory' className={isActive('/admin/inventory')}>📦 Inventory</Link></li>
            <li><Link to='/admin/orders' className={isActive('/admin/orders')}>📋 Orders</Link></li>
          </>
        ):(
          <>
            <li><Link to='/dashboard' className={isActive('/dashboard')}>🏠 Dashboard</Link></li>
            <li><Link to='/build-pizza' className={isActive('/build-pizza')}>🍕 Build Pizza</Link></li>
            <li><Link to='/my-orders' className={isActive('/my-orders')}>📦 My Orders</Link></li>
          </>
        )}
        <li><button className='navbar-logout' onClick={handleLogout}>🚪 Logout</button></li>
      </ul>
    </nav>
  );
};
export default Navbar;
