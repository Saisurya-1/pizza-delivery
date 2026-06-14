/* eslint-disable */
import React,{useState,useEffect} from 'react';
import axios from 'axios';
import{toast}from 'react-toastify';
import './Orders.css';
const ALL=['All','Order Placed','Order Received','In the Kitchen','Sent to Delivery'];
const CBC=(s)=>({['Order Placed']:'cb-p',['Order Received']:'cb-r',['In the Kitchen']:'cb-k',['Sent to Delivery']:'cb-d'}[s]||'cb-p');
const fmt=(d)=>new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const Orders=()=>{
  const[orders,setOrders]=useState([]);
  const[filter,setFilter]=useState('All');
  const[loading,setLoading]=useState(true);
  const[updating,setUpdating]=useState({});
  const[sel,setSel]=useState({});
  const fetch=async()=>{
    try{const{data}=await axios.get('/api/orders');if(data.success){setOrders(data.orders);const s={};data.orders.forEach(o=>{s[o._id]=o.status;});setSel(s);}}
    catch{toast.error('Failed to load');}finally{setLoading(false);}
  };
  useEffect(()=>{fetch();},[]);
  const filtered=filter==='All'?orders:orders.filter(o=>o.status===filter);
  const update=async(id)=>{
    setUpdating({...updating,[id]:true});
    try{const{data}=await axios.put('/api/orders/'+id+'/status',{status:sel[id]});if(data.success){toast.success('Status updated to "'+sel[id]+'"');fetch();}}
    catch(err){toast.error(err.response?.data?.message||'Update failed');}
    finally{setUpdating({...updating,[id]:false});}
  };
  if(loading)return<div style={{color:'#555',textAlign:'center',padding:80,fontSize:16}}>Loading orders...</div>;
  return(
    <div className="oadm-page">
      <div className="oadm-hdr"><h1>Manage <span>Orders</span></h1><div style={{color:'#888',fontSize:14}}>{orders.length} total orders</div></div>
      <div className="ftabs">
        {ALL.map(s=><button key={s} className={`ftab ${filter===s?'active':''}`} onClick={()=>setFilter(s)}>{s}{s!=='All'&&<span style={{marginLeft:6,opacity:0.7}}>({orders.filter(o=>o.status===s).length})</span>}</button>)}
      </div>
      {filtered.length===0?<div style={{textAlign:'center',padding:80,color:'#555'}}>No orders with status "{filter}"</div>:(
        <div className="orders-grid">
          {filtered.map(o=>(
            <div key={o._id} className="oadm-card">
              <div className="oac-top">
                <div><div className="oac-num">#{o.orderNumber}</div><div className="oac-cust">Customer: <strong>{o.user?.name||'N/A'}</strong> · {o.user?.email}</div><div className="oac-date">{fmt(o.createdAt)}</div></div>
                <div className="oac-price">₹{o.price}</div>
              </div>
              <div className="chips">
                <span className="chip">🍞 <strong>Base:</strong> {o.pizza?.base}</span>
                <span className="chip">🍅 <strong>Sauce:</strong> {o.pizza?.sauce}</span>
                <span className="chip">🧀 <strong>Cheese:</strong> {o.pizza?.cheese}</span>
                {o.pizza?.veggies?.length>0&&<span className="chip">🥦 <strong>Veggies:</strong> {o.pizza.veggies.join(', ')}</span>}
                {o.pizza?.meat?.length>0&&<span className="chip">🍖 <strong>Meat:</strong> {o.pizza.meat.join(', ')}</span>}
              </div>
              <div className="stat-row">
                <span className={`cur-badge ${CBC(o.status)}`}>{o.status}</span>
                <span style={{color:'#555',fontSize:13}}>→</span>
                <select className="sselect" value={sel[o._id]||o.status} onChange={e=>setSel({...sel,[o._id]:e.target.value})}>
                  {ALL.slice(1).map(s=><option key={s} value={s}>{s}</option>)}
                </select>
                <button className="upd-btn" onClick={()=>update(o._id)} disabled={updating[o._id]||sel[o._id]===o.status}>{updating[o._id]?'Updating...':'✅ Update Status'}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default Orders;
