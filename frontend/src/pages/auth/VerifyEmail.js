import React,{useEffect,useState} from 'react';
import{useParams,Link}from 'react-router-dom';
import axios from 'axios';
import './VerifyEmail.css';
const VerifyEmail=()=>{
  const{token}=useParams();
  const[status,setStatus]=useState('loading');
  const[message,setMessage]=useState('');
  useEffect(()=>{
    axios.get('/api/auth/verify-email/'+token)
      .then(({data})=>{if(data.success){setStatus('success');setMessage(data.message);}else{setStatus('error');setMessage(data.message);}})
      .catch(err=>{setStatus('error');setMessage(err.response?.data?.message||'Verification failed');});
  },[token]);
  return(
    <div className="ve-page">
      <div className="ve-card">
        {status==='loading'&&<><div className="ve-spinner"/><p style={{color:'#888',fontSize:16}}>Verifying your email...</p></>}
        {status==='success'&&<><span className="ve-icon">🎉</span><h2 style={{color:'#2d6a4f',fontSize:24,marginBottom:12}}>Email Verified!</h2><p style={{color:'#666',marginBottom:24}}>{message}</p><Link to="/login" className="ve-btn">🚀 Go to Login</Link></>}
        {status==='error'&&<><span className="ve-icon">❌</span><h2 style={{color:'#e63946',fontSize:24,marginBottom:12}}>Verification Failed</h2><p style={{color:'#666',marginBottom:24}}>{message}</p><Link to="/login" className="ve-btn secondary">← Back to Login</Link></>}
      </div>
    </div>
  );
};
export default VerifyEmail;
