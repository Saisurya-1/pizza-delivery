import React,{useState,useEffect} from 'react';
import{useNavigate}from 'react-router-dom';
import axios from 'axios';
import{toast}from 'react-toastify';
import './PizzaBuilder.css';
const STEPS=[
  {id:1,label:'Base',emoji:'🍞',key:'base',multiple:false,cat:'base'},
  {id:2,label:'Sauce',emoji:'🍅',key:'sauce',multiple:false,cat:'sauce'},
  {id:3,label:'Cheese',emoji:'🧀',key:'cheese',multiple:false,cat:'cheese'},
  {id:4,label:'Veggies',emoji:'🥦',key:'veggies',multiple:true,cat:'veggie'},
  {id:5,label:'Meat',emoji:'🍖',key:'meat',multiple:true,cat:'meat'},
];
const loadRazorpay=()=>new Promise(resolve=>{
  if(document.getElementById('rzp-script'))return resolve(true);
  const s=document.createElement('script');s.id='rzp-script';s.src='https://checkout.razorpay.com/v1/checkout.js';
  s.onload=()=>resolve(true);s.onerror=()=>resolve(false);document.body.appendChild(s);
});
const PizzaBuilder=()=>{
  const[step,setStep]=useState(0);
  const[menu,setMenu]=useState({});
  const[sel,setSel]=useState({base:'',sauce:'',cheese:'',veggies:[],meat:[]});
  const[loading,setLoading]=useState(true);
  const[paying,setPaying]=useState(false);
  const navigate=useNavigate();
  useEffect(()=>{
    axios.get('/api/pizza/menu').then(({data})=>{if(data.success)setMenu(data.menu);}).catch(()=>toast.error('Failed to load menu')).finally(()=>setLoading(false));
    loadRazorpay();
  },[]);
  const cur=STEPS[step];
  const items=menu[cur.cat]||[];
  const pick=(name)=>{
    if(cur.multiple){const arr=sel[cur.key];setSel({...sel,[cur.key]:arr.includes(name)?arr.filter(i=>i!==name):[...arr,name]});}
    else setSel({...sel,[cur.key]:name});
  };
  const isSel=(name)=>cur.multiple?sel[cur.key].includes(name):sel[cur.key]===name;
  const canNext=()=>cur.multiple?true:!!sel[cur.key];
  const calcTotal=()=>{
    let t=50;
    const all=Object.values(menu).flat();
    const map={};all.forEach(i=>{map[i.name]=i.price;});
    [sel.base,sel.sauce,sel.cheese,...sel.veggies,...sel.meat].filter(Boolean).forEach(n=>{if(map[n])t+=map[n];});
    return t;
  };
  const handlePay=async()=>{
    if(!sel.base||!sel.sauce||!sel.cheese)return toast.error('Complete required steps');
    setPaying(true);
    try{
      const total=calcTotal();
      const{data:od}=await axios.post('/api/payment/create-order',{amount:total});
      if(!od.success)throw new Error('Order creation failed');
      const opts={
        key:od.key,amount:od.amount,currency:od.currency,name:'PizzaCraft',description:'Custom Pizza',order_id:od.orderId,
        handler:async(r)=>{
          try{
            const v=await axios.post('/api/payment/verify',{razorpay_order_id:r.razorpay_order_id,razorpay_payment_id:r.razorpay_payment_id,razorpay_signature:r.razorpay_signature});
            if(v.data.success){
              await axios.post('/api/orders',{pizza:sel,razorpayOrderId:r.razorpay_order_id,paymentId:r.razorpay_payment_id});
              toast.success('Order placed successfully!');navigate('/my-orders');
            }
          }catch{toast.error('Verification failed');}finally{setPaying(false);}
        },
        prefill:{name:'PizzaCraft Customer'},theme:{color:'#e63946'},
        modal:{ondismiss:()=>{setPaying(false);toast.info('Payment cancelled');}},
      };
      new window.Razorpay(opts).open();
    }catch(err){toast.error(err.response?.data?.message||'Payment failed');setPaying(false);}
  };
  if(loading)return<div style={{textAlign:'center',padding:'100px',color:'#888',fontSize:18}}>Loading menu... 🍕</div>;
  return(
    <div className="builder-page">
      <div className="builder-header"><h1>Build Your <span>Pizza</span></h1><p>Customize every layer to perfection</p></div>
      <div className="progress-bar">
        {STEPS.map((s,i)=>(
          <React.Fragment key={s.id}>
            <div className="step-ind">
              <div className={`step-circle ${i===step?'active':i<step?'done':''}`}>{i<step?'✓':s.emoji}</div>
              <div className={`step-lbl ${i===step?'active':i<step?'done':''}`}>{s.label}</div>
            </div>
            {i<STEPS.length-1&&<div className={`step-conn ${i<step?'done':''}`}/>}
          </React.Fragment>
        ))}
      </div>
      <div className="builder-layout">
        <div className="options-panel">
          <h2 className="options-title">{cur.emoji} Choose Your {cur.label}</h2>
          <p className="options-sub">{cur.multiple?'Select one or more (optional)':`Pick one ${cur.label.toLowerCase()}`}</p>
          <div className="options-grid">
            {items.map(item=>(
              <div key={item._id} className={`opt-card ${isSel(item.name)?'selected':''} ${item.stock===0?'oos':''}`} onClick={()=>item.stock>0&&pick(item.name)}>
                {isSel(item.name)&&<div className="check">✓</div>}
                <span className="opt-emoji">{cur.emoji}</span>
                <div className="opt-name">{item.name}</div>
                <div className="opt-price">+₹{item.price}</div>
                <div className="opt-stock">{item.stock>0?`${item.stock} in stock`:'Out of stock'}</div>
              </div>
            ))}
          </div>
          <div className="builder-nav">
            <button className="nav-back" onClick={()=>setStep(s=>s-1)} disabled={step===0}>← Back</button>
            {step<STEPS.length-1?(
              <button className="nav-next" onClick={()=>setStep(s=>s+1)} disabled={!canNext()}>Next →</button>
            ):(
              <button className="nav-next" onClick={handlePay} disabled={paying||!sel.base||!sel.sauce||!sel.cheese}>{paying?'Processing...':'💳 Pay Now'}</button>
            )}
          </div>
        </div>
        <div className="summary-panel">
          <div className="summary-card">
            <div className="sum-title">🧾 Your Pizza</div>
            {STEPS.map(s=>{
              const v=sel[s.key];const d=Array.isArray(v)?v.join(', ')||'None':v||'—';
              return<div key={s.id} className="sum-row"><span className="sum-lbl">{s.emoji} {s.label}</span><span className="sum-val">{d}</span></div>;
            })}
            <hr className="sum-div"/>
            <div className="sum-total"><span className="sum-total-lbl">Total</span><span className="sum-total-amt">₹{calcTotal()}</span></div>
            <div style={{fontSize:12,color:'#aaa',textAlign:'right',marginTop:4}}>incl. ₹50 delivery</div>
            {step===STEPS.length-1&&<button className="pay-btn" onClick={handlePay} disabled={paying||!sel.base||!sel.sauce||!sel.cheese}>{paying?<><div className="pay-spinner"/>Processing...</>:<>💳 Pay ₹{calcTotal()}</>}</button>}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PizzaBuilder;
