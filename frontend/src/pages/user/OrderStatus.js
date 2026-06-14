/* eslint-disable */
import React,{useState,useEffect} from 'react';
import{Link}from 'react-router-dom';
import axios from 'axios';
import './OrderStatus.css';
const TL=[{l:'Order\nPlaced',e:'📋'},{l:'Order\nReceived',e:'✅'},{l:'In the\nKitchen',e:'👨\u200d🍳'},{l:'Sent to\nDelivery',e:'🛵'}];
const SI={'Order Placed':0,'Order Received':1,'In the Kitchen':2,'Sent to Delivery':3};
const fmt=(d)=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const OrderStatus=()=>{
  const[orders,setOrders]=useState([]);
  const[loading,setLoading]=useState(true);
  const fetch=async()=>{try{const{data}=await axios.get('/api/orders/my-orders');if(data.success)setOrders(data.orders);}catch{}finally{setLoading(false);}};
  useEffect(()=>{fetch();const id=setInterval(fetch,30000);return()=>clearInterval(id);},[]);
  if(loading)return<div style={{textAlign:'center',padding:'80px',color:'#888',fontSize:16}}>Loading orders... 🍕</div>;
  return(
    <div className="myorders-page">
      <div className="myorders-header"><h1>My <span>Orders</span></h1><p>Track your pizza in real-time</p></div>
      <p className="refresh-note">🔄 Auto-refreshes every 30 seconds</p>
      {orders.length===0?(
        <div className="no-orders-state"><span className="big">🛒</span><h3>No orders yet</h3><p>Build your perfect pizza!</p><Link to="/build-pizza">🍕 Build My Pizza</Link></div>
      ):(
        <div className="orders-list">
          {orders.map(o=>{
            const si=SI[o.status]??0;
            return(
              <div key={o._id} className="order-card">
                <div className="ocard-top"><div><div className="ocard-num">#{o.orderNumber}</div><div className="ocard-date">{fmt(o.createdAt)}</div></div><div className="ocard-price">₹{o.price}</div></div>
                <div className="timeline">
                  {TL.map((t,i)=>(
                    <React.Fragment key={i}>
                      <div className="tl-step"><div className={`tl-dot ${i===si?'active':i<si?'done':''}`}>{i<si?'✓':t.e}</div><div className={`tl-lbl ${i===si?'active':i<si?'done':''}`}>{t.l}</div></div>
                      {i<TL.length-1&&<div className={`tl-line ${i<si?'done':''}`}/>}
                    </React.Fragment>
                  ))}
                </div>
                <div className="ocard-details">
                  <div className="detail-grid">
                    <div className="detail-chip"><div className="detail-cat">🍞 Base</div><div className="detail-val">{o.pizza.base}</div></div>
                    <div className="detail-chip"><div className="detail-cat">🍅 Sauce</div><div className="detail-val">{o.pizza.sauce}</div></div>
                    <div className="detail-chip"><div className="detail-cat">🧀 Cheese</div><div className="detail-val">{o.pizza.cheese}</div></div>
                    {o.pizza.veggies?.length>0&&<div className="detail-chip"><div className="detail-cat">🥦 Veggies</div><div className="detail-val">{o.pizza.veggies.join(', ')}</div></div>}
                    {o.pizza.meat?.length>0&&<div className="detail-chip"><div className="detail-cat">🍖 Meat</div><div className="detail-val">{o.pizza.meat.join(', ')}</div></div>}
                    <div className="detail-chip"><div className="detail-cat">💳 Payment</div><div className="detail-val">{o.paymentStatus}</div></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default OrderStatus;
