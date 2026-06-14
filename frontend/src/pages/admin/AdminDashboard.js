/* eslint-disable */
import React,{useState,useEffect} from 'react';
import{Link}from 'react-router-dom';
import axios from 'axios';
import{useAuth}from '../../context/AuthContext';
import './AdminDashboard.css';
const TC=(s)=>({['Order Placed']:'tb-p',['Order Received']:'tb-r',['In the Kitchen']:'tb-k',['Sent to Delivery']:'tb-d'}[s]||'tb-p');
const BCOLS={'Order Placed':'#64b5f6','Order Received':'#ffb74d','In the Kitchen':'#fff176','Sent to Delivery':'#81c784'};
const fmt=(d)=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const AdminDashboard=()=>{
  const{user}=useAuth();
  const[stats,setStats]=useState(null);
  const[orders,setOrders]=useState([]);
  const[loading,setLoading]=useState(true);
  useEffect(()=>{
    Promise.all([axios.get('/api/orders/admin/stats'),axios.get('/api/orders')])
      .then(([s,o])=>{if(s.data.success)setStats(s.data.stats);if(o.data.success)setOrders(o.data.orders.slice(0,10));})
      .catch(console.error).finally(()=>setLoading(false));
  },[]);
  if(loading)return<div style={{color:'#555',textAlign:'center',padding:80,fontSize:16}}>Loading...</div>;
  return(
    <div className="adm-page">
      <div className="adm-header"><h1>Admin <span>Dashboard</span></h1><p>Welcome back, {user?.name}</p></div>
      <div className="adm-stats">
        <div className="astat red"><span className="astat-icon">📦</span><div className="astat-val">{stats?.totalOrders||0}</div><div className="astat-lbl">Total Orders</div></div>
        <div className="astat orange"><span className="astat-icon">⏳</span><div className="astat-val">{stats?.pendingOrders||0}</div><div className="astat-lbl">Pending Orders</div></div>
        <div className="astat green"><span className="astat-icon">💰</span><div className="astat-val">₹{stats?.revenueToday||0}</div><div className="astat-lbl">Revenue Today</div></div>
        <div className="astat blue"><span className="astat-icon">⚠️</span><div className="astat-val">{stats?.lowStockItems||0}</div><div className="astat-lbl">Low Stock Items</div></div>
      </div>
      <div className="adm-grid">
        <div className="adm-panel" style={{gridColumn:'span 2'}}>
          <div className="adm-panel-title">📋 Recent Orders</div>
          {orders.length===0?<p style={{color:'#555',textAlign:'center',padding:24}}>No orders yet</p>:(
            <table className="otable">
              <thead><tr><th>Order #</th><th>Customer</th><th>Pizza</th><th>Amount</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map(o=>(
                  <tr key={o._id}>
                    <td style={{color:'#fff',fontWeight:600}}>#{o.orderNumber}</td>
                    <td>{o.user?.name||'N/A'}</td>
                    <td>{o.pizza?.base}+{o.pizza?.sauce}</td>
                    <td style={{color:'#f4a261',fontWeight:700}}>₹{o.price}</td>
                    <td>{fmt(o.createdAt)}</td>
                    <td><span className={`tb ${TC(o.status)}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="adm-panel">
          <div className="adm-panel-title">📊 Status Distribution</div>
          <div className="sbars">
            {stats?.statusCounts?.map(sc=>{
              const pct=stats.totalOrders>0?(sc.count/stats.totalOrders)*100:0;
              return(
                <div key={sc._id}>
                  <div className="sbar-lbl"><span>{sc._id}</span><span style={{color:'#fff',fontWeight:700}}>{sc.count}</span></div>
                  <div className="sbar-track"><div className="sbar-fill" style={{width:pct+'%',background:BCOLS[sc._id]||'#e63946'}}/></div>
                </div>
              );
            })||<p style={{color:'#555'}}>No data yet</p>}
          </div>
        </div>
        <div className="adm-panel">
          <div className="adm-panel-title">⚡ Quick Actions</div>
          <div className="qlinks">
            <Link to="/admin/orders" className="qlink"><span style={{fontSize:24}}>📋</span><div><div style={{fontWeight:700,color:'#fff'}}>Manage Orders</div><div style={{fontSize:12,color:'#666'}}>Update statuses</div></div></Link>
            <Link to="/admin/inventory" className="qlink"><span style={{fontSize:24}}>📦</span><div><div style={{fontWeight:700,color:'#fff'}}>Manage Inventory</div><div style={{fontSize:12,color:'#666'}}>Update stock levels</div></div></Link>
            {stats?.lowStockItems>0&&<Link to="/admin/inventory" className="qlink" style={{borderColor:'#e63946'}}><span style={{fontSize:24}}>⚠️</span><div><div style={{fontWeight:700,color:'#e63946'}}>Low Stock Alert</div><div style={{fontSize:12,color:'#666'}}>{stats.lowStockItems} items need restocking</div></div></Link>}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminDashboard;
