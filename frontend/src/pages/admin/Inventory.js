import React,{useState,useEffect} from 'react';
import axios from 'axios';
import{toast}from 'react-toastify';
import './Inventory.css';
const TABS=['All','base','sauce','cheese','veggie','meat'];
const EM={All:'🍕',base:'🍞',sauce:'🍅',cheese:'🧀',veggie:'🥦',meat:'🍖'};
const getSt=(i)=>{if(i.stock<i.threshold/2)return 'crit';if(i.stock<i.threshold)return 'low';return 'ok';};
const Inventory=()=>{
  const[items,setItems]=useState([]);
  const[tab,setTab]=useState('All');
  const[loading,setLoading]=useState(true);
  const[edits,setEdits]=useState({});
  const[showModal,setShowModal]=useState(false);
  const[newItem,setNewItem]=useState({name:'',category:'base',price:'',stock:100,threshold:20});
  const fetch=async()=>{try{const{data}=await axios.get('/api/inventory');if(data.success)setItems(data.all||[]);}catch{toast.error('Failed to load');}finally{setLoading(false);}};
  useEffect(()=>{fetch();},[]);
  const filtered=tab==='All'?items:items.filter(i=>i.category===tab);
  const low=items.filter(i=>getSt(i)!=='ok');
  const saveStock=async(item)=>{
    const v=parseInt(edits[item._id]);if(isNaN(v)||v<0)return toast.error('Invalid');
    try{const{data}=await axios.put('/api/inventory/'+item._id,{stock:v});if(data.success){toast.success('Updated '+item.name);fetch();const c={...edits};delete c[item._id];setEdits(c);}}
    catch{toast.error('Update failed');}
  };
  const delItem=async(id,name)=>{
    if(!window.confirm('Remove '+name+'?'))return;
    try{await axios.delete('/api/inventory/'+id);toast.success('Removed');fetch();}catch{toast.error('Delete failed');}
  };
  const addItem=async(e)=>{
    e.preventDefault();
    try{const{data}=await axios.post('/api/inventory',{...newItem,price:Number(newItem.price)});if(data.success){toast.success('Added!');setShowModal(false);setNewItem({name:'',category:'base',price:'',stock:100,threshold:20});fetch();}}
    catch(err){toast.error(err.response?.data?.message||'Failed');}
  };
  if(loading)return<div style={{color:'#888',textAlign:'center',padding:80}}>Loading...</div>;
  return(
    <div className="inv-page">
      <div className="inv-hdr"><h1>Inventory <span>Management</span></h1><button className="add-btn" onClick={()=>setShowModal(true)}>+ Add Item</button></div>
      {low.length>0&&<div className="low-banner"><h3>⚠️ {low.length} item(s) below threshold</h3><div className="low-tags">{low.map(i=><span key={i._id} className={`low-tag ${getSt(i)==='crit'?'crit':''}`}>{i.name} ({i.stock})</span>)}</div></div>}
      <div className="inv-tabs">{TABS.map(t=><button key={t} className={`inv-tab ${tab===t?'active':''}`} onClick={()=>setTab(t)}>{EM[t]} {t.charAt(0).toUpperCase()+t.slice(1)}</button>)}</div>
      <div className="inv-wrap">
        <table className="inv-tbl">
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Threshold</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(item=>{
              const st=getSt(item);const ev=edits[item._id]!==undefined?edits[item._id]:item.stock;
              return(
                <tr key={item._id}>
                  <td style={{color:'#fff',fontWeight:600}}>{item.name}</td>
                  <td style={{textTransform:'capitalize'}}>{item.category}</td>
                  <td style={{color:'#f4a261',fontWeight:700}}>₹{item.price}</td>
                  <td><div className="sedit"><input type="number" className="sinput" value={ev} min="0" onChange={e=>setEdits({...edits,[item._id]:e.target.value})}/>{edits[item._id]!==undefined&&<button className="save-btn" onClick={()=>saveStock(item)}>Save</button>}</div></td>
                  <td>{item.threshold}</td>
                  <td>{st==='ok'&&<span className="badge-ok">✅ OK</span>}{st==='low'&&<span className="badge-low">⚠️ Low</span>}{st==='crit'&&<span className="badge-crit">🔴 Critical</span>}</td>
                  <td><button className="del-btn" onClick={()=>delItem(item._id,item.name)}>Remove</button></td>
                </tr>
              );
            })}
            {filtered.length===0&&<tr><td colSpan={7} style={{textAlign:'center',color:'#555',padding:32}}>No items</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal&&(
        <div className="modal-ov" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className="modal-box">
            <div className="modal-title">➕ Add New Item</div>
            <form className="mform" onSubmit={addItem}>
              <label>Item Name</label><input type="text" placeholder="e.g. Garlic Sauce" required value={newItem.name} onChange={e=>setNewItem({...newItem,name:e.target.value})}/>
              <label>Category</label><select value={newItem.category} onChange={e=>setNewItem({...newItem,category:e.target.value})}><option value="base">Base</option><option value="sauce">Sauce</option><option value="cheese">Cheese</option><option value="veggie">Veggie</option><option value="meat">Meat</option></select>
              <label>Price (₹)</label><input type="number" placeholder="50" required min="1" value={newItem.price} onChange={e=>setNewItem({...newItem,price:e.target.value})}/>
              <label>Initial Stock</label><input type="number" min="0" value={newItem.stock} onChange={e=>setNewItem({...newItem,stock:e.target.value})}/>
              <label>Threshold</label><input type="number" min="1" value={newItem.threshold} onChange={e=>setNewItem({...newItem,threshold:e.target.value})}/>
              <div className="modal-acts"><button type="submit" className="modal-save">✅ Add Item</button><button type="button" className="modal-cancel" onClick={()=>setShowModal(false)}>Cancel</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Inventory;
