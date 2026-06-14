import React,{useState} from 'react';
import{Link}from 'react-router-dom';
import axios from 'axios';
import{toast}from 'react-toastify';
import './ForgotPassword.css';
const ForgotPassword=()=>{
  const[email,setEmail]=useState('');
  const[loading,setLoading]=useState(false);
  const[sent,setSent]=useState(false);
  const handleSubmit=async(e)=>{
    e.preventDefault();
    if(!email)return toast.error('Enter your email');
    setLoading(true);
    try{const{data}=await axios.post('/api/auth/forgot-password',{email});if(data.success)setSent(true);else toast.error(data.message);}
    catch(err){toast.error(err.response?.data?.message||'Something went wrong');}
    finally{setLoading(false);}
  };
  return(
    <div className="fp-page">
      <div className="fp-card">
        {sent?(
          <div className="sent-box"><span style={{fontSize:64,display:'block',marginBottom:16}}>📬</span><h2>Check your inbox!</h2><p>Reset link sent to <strong>{email}</strong>.<br/>Expires in 1 hour.</p><Link to="/login" className="back-btn">← Back to Login</Link></div>
        ):(
          <>
            <div className="fp-header"><span style={{fontSize:52}}>🔐</span><h1>Forgot Password?</h1><p>Enter your email and we'll send a reset link.</p></div>
            <form className="fp-form" onSubmit={handleSubmit}>
              <div className="form-group"><label>Email Address</label><div className="fp-wrap"><span className="fp-icon">📧</span><input type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div></div>
              <button type="submit" className="fp-btn" disabled={loading}>{loading?'Sending...':'📨 Send Reset Link'}</button>
            </form>
            <div className="fp-footer"><Link to="/login">← Back to Login</Link></div>
          </>
        )}
      </div>
    </div>
  );
};
export default ForgotPassword;
