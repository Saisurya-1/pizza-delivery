import React,{useState} from 'react';
import{Link,useNavigate}from 'react-router-dom';
import{toast}from 'react-toastify';
import{useAuth}from '../../context/AuthContext';
import './Login.css';
const Login=()=>{
  const[form,setForm]=useState({email:'',password:''});
  const[loading,setLoading]=useState(false);
  const{login}=useAuth();
  const navigate=useNavigate();
  const handleChange=(e)=>setForm({...form,[e.target.name]:e.target.value});
  const handleSubmit=async(e)=>{
    e.preventDefault();
    if(!form.email||!form.password)return toast.error('Please fill all fields');
    setLoading(true);
    try{
      const data=await login(form.email,form.password);
      if(data.success){toast.success('Welcome back '+data.user.name+'!');navigate(data.user.role==='admin'?'/admin':'/dashboard');}
      else toast.error(data.message);
    }catch(err){toast.error(err.response?.data?.message||'Login failed');}
    finally{setLoading(false);}
  };
  return(
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo"><span style={{fontSize:56,display:'block',marginBottom:8}}>🍕</span><h1>Pizza<span>Craft</span></h1><p>Sign in to build your perfect pizza</p></div>
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Email Address</label><div className="input-wrap"><span className="input-icon">📧</span><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange}/></div></div>
            <div className="form-group"><label>Password</label><div className="input-wrap"><span className="input-icon">🔒</span><input type="password" name="password" placeholder="Enter your password" value={form.password} onChange={handleChange}/></div></div>
            <div className="login-extras"><span/><Link to="/forgot-password" className="forgot-link">Forgot password?</Link></div>
            <button type="submit" className="login-btn" disabled={loading}>{loading?<><div className="btn-spinner"/>Signing in...</>:<>🚀 Sign In</>}</button>
          </form>
          <div className="login-footer">Don't have an account?<Link to="/register"> Create one free</Link></div>
          <div className="admin-hint">🛡️ <strong>Admin?</strong> Use your admin credentials to access the admin panel</div>
        </div>
      </div>
    </div>
  );
};
export default Login;
