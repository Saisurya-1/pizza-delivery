/* eslint-disable */
import React,{useState,useEffect} from 'react';
import{Link}from 'react-router-dom';
import axios from 'axios';
import{useAuth}from '../../context/AuthContext';
import './Dashboard.css';
const EMOJI={base:'🍞',sauce:'🍅',cheese:'🧀',veggie:'🥦',meat:'🍖'};
const SC=(s)=>({['Order Placed']:'placed',['Order Received']:'received',['In the Kitchen']:'kitchen',['Sent to Delivery']:'delivery'}[s]||'placed');
const Dashboard=()=>{
  const{user}=useAuth();
  const[orders,setOrders]=useState([]);
  const[menu,setMenu]=useState({});
  const[loading,setLoading]=useState(true);
  useEffect(()=>{
    Promise.all([axios.get('/api/orders/my-orders'),axios.get('/api/pizza/menu')])
      .then(([o,m])=>{if(o.data.success)setOrders(o.data.orders.slice(0,3));if(m.data.success)setMenu(m.data.menu);})
      .catch(console.error).finally(()=>setLoading(false));
  },[]);
  const total=Object.values(menu).flat().length;
  const pending=orders.filter(o=>o.status!=='Sent to Delivery').length;
  return(
    <div className="dash-page">
      <section className="dash-hero">
        <div className="hero-greeting">Welcome back 👋</div>
        <h1 className="hero-title">Hey, <span>{user?.name?.split(' ')[0]}!</span></h1>
        <p className="hero-sub">Ready to craft your perfect pizza today?</p>
        <Link to="/build-pizza" className="hero-cta">🍕 Start Building My Pizza</Link>
      </section>
      <div className="dash-stats">
        <div className="stat-card"><span className="stat-icon">📦</span><div className="stat-value">{orders.length}</div><div className="stat-label">Recent Orders</div></div>
        <div className="stat-card"><span className="stat-icon">⏳</span><div className="stat-value">{pending}</div><div className="stat-label">In Progress</div></div>
        <div className="stat-card"><span className="stat-icon">🍕</span><div className="stat-value">{total}+</div><div className="stat-label">Menu Items</div></div>
      </div>
      <section className="dash-section">
        <div className="section-header"><h2 className="section-title">Recent <span>Orders</span></h2><Link to="/my-orders" className="view-all">View all →</Link></div>
        {loading?<p style={{textAlign:'center',color:'#aaa',padding:40}}>Loading...</p>:orders.length===0?(
          <div className="no-orders"><span style={{fontSize:48,display:'block',marginBottom:12}}>🛒</span><p>No orders yet. Build your first pizza!</p><Link to="/build-pizza" style={{color:'#e63946',fontWeight:600,marginTop:12,display:'inline-block'}}>Build Now →</Link></div>
        ):(
          <div className="orders-list">
            {orders.map(o=>(
              <div key={o._id} className={`order-row ${SC(o.status)}`}>
                <div><div className="order-num">#{o.orderNumber}</div><div className="order-desc">{o.pizza.base} · {o.pizza.sauce} · {o.pizza.cheese}</div></div>
                <div style={{display:'flex',alignItems:'center',gap:16}}><span className="order-price">₹{o.price}</span><span className={`order-badge b-${SC(o.status)}`}>{o.status}</span></div>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="dash-section">
        <div className="section-header"><h2 className="section-title">Our <span>Menu</span></h2><Link to="/build-pizza" className="view-all">Build pizza →</Link></div>
        <div className="menu-grid">
          {Object.entries(menu).map(([cat,items])=>items.slice(0,3).map(item=>(
            <div key={item._id} className="menu-card">
              <span className="menu-card-icon">{EMOJI[cat]||'🍕'}</span>
              <div className="menu-card-name">{item.name}</div>
              <div className="menu-card-price">₹{item.price}</div>
              <div className="menu-card-cat">{cat}</div>
            </div>
          )))}
        </div>
      </section>
    </div>
  );
};
export default Dashboard;
