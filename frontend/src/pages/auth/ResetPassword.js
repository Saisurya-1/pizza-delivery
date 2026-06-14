import React,{useState} from 'react';
import{useParams,useNavigate,Link}from 'react-router-dom';
import axios from 'axios';
import{toast}from 'react-toastify';
import './ResetPassword.css';
const ResetPassword=()=>{
  const{token}=useParams();
  const navigate=useNavigate();
  const[form,setForm]=useState({password:'',confirm:''});
  const[loading,setLoading]=useState(false);
  const handleSubmit=async(e)=>{
    e.preventDefault();
    if(form.password!==form.confirm)return toast.error('Passwords do not match');
    if(form.password.length<6)return toast.error('Min 6 characters');
    setLoading(true);
    try{const{data}=await axios.post('/api/auth/reset-password/'+token,{password:form.password});if(data.success){toast.success('Password reset!');setTimeout(()=>navigate('/login'),1500);}else toast.error(data.message);}
    catch(err){toast.error(err.response?.data?.message||'Reset failed');}
    finally{setLoading(false);}
  };
  return(
    <div className="rp-page">
      <div className="rp-card">
        <div className="rp-header"><span style={{fontSize:52}}>🔑</span><h1>Reset Password</h1><p>Enter your new password below</p></div>
        <form className="rp-form" onSubmit={handleSubmit}>
          <div className="form-group"><label>New Password</label><div className="rp-wrap"><span className="rp-icon">🔒</span><input type="password" placeholder="Min 6 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div></div>
          <div className="form-group"><label>Confirm Password</label><div className="rp-wrap"><span className="rp-icon">🔐</span><input type="password" placeholder="Re-enter password" value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/></div></div>
          <button type="submit" className="rp-btn" disabled={loading}>{loading?'Resetting...':'✅ Reset Password'}</button>
        </form>
        <div style={{textAlign:'center',marginTop:16}}><Link to="/login" style={{color:'#e63946',fontWeight:600}}>← Back to Login</Link></div>
      </div>
    </div>
  );
};
export default ResetPassword;
