import React,{useState} from 'react';
import{Link}from 'react-router-dom';
import{toast}from 'react-toastify';
import{useAuth}from '../../context/AuthContext';
import './Register.css';
const getStrength=(p)=>{if(!p)return null;if(p.length<6)return{l:'Weak',w:'33%',c:'#e63946'};if(p.length<10)return{l:'Medium',w:'66%',c:'#f4a261'};return{l:'Strong',w:'100%',c:'#2d6a4f'};};
const Register=()=>{
  const[form,setForm]=useState({name:'',email:'',password:'',confirmPassword:'',role:'user'});
  const[loading,setLoading]=useState(false);
  const[done,setDone]=useState(false);
  const{register}=useAuth();
  const ch=(e)=>setForm({...form,[e.target.name]:e.target.value});
  const str=getStrength(form.password);
  const handleSubmit=async(e)=>{
    e.preventDefault();
    if(!form.name||!form.email||!form.password)return toast.error('Fill all fields');
    if(form.password!==form.confirmPassword)return toast.error('Passwords do not match');
    if(form.password.length<6)return toast.error('Password min 6 chars');
    setLoading(true);
    try{const data=await register(form);if(data.success)setDone(true);else toast.error(data.message);}
    catch(err){toast.error(err.response?.data?.message||'Registration failed');}
    finally{setLoading(false);}
  };
  return(
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          {done?(
            <div className="success-msg">
              <span>✅</span><h2>Registration Successful!</h2>
              <p>We sent a verification email to <strong>{form.email}</strong>.<br/>Check your inbox and click the link.</p>
              <Link to="/login" style={{color:'#e63946',fontWeight:600,display:'block',marginTop:20}}>← Back to Login</Link>
            </div>
          ):(
            <>
              <div className="register-logo"><h1>🍕 Pizza<span>Craft</span></h1><p>Create your account</p></div>
              <form className="reg-form" onSubmit={handleSubmit}>
                <div className="form-group"><label>Full Name</label><div className="reg-input-wrap"><span className="reg-icon">👤</span><input type="text" name="name" placeholder="John Doe" value={form.name} onChange={ch}/></div></div>
                <div className="form-group"><label>Email</label><div className="reg-input-wrap"><span className="reg-icon">📧</span><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={ch}/></div></div>
                <div className="form-group"><label>Account Type</label><div className="reg-input-wrap"><span className="reg-icon">🔖</span><select name="role" value={form.role} onChange={ch}><option value="user">Customer</option><option value="admin">Admin</option></select></div></div>
                <div className="form-group"><label>Password</label><div className="reg-input-wrap"><span className="reg-icon">🔒</span><input type="password" name="password" placeholder="Min 6 characters" value={form.password} onChange={ch}/></div>
                  {str&&<><div className="strength-bar-wrap"><div className="strength-bar" style={{width:str.w,background:str.c}}/></div><div style={{fontSize:11,color:str.c,fontWeight:600,marginTop:4}}>{str.l} password</div></>}
                </div>
                <div className="form-group"><label>Confirm Password</label><div className="reg-input-wrap"><span className="reg-icon">🔑</span><input type="password" name="confirmPassword" placeholder="Re-enter password" value={form.confirmPassword} onChange={ch}/></div></div>
                <button type="submit" className="register-btn" disabled={loading}>{loading?<><div className="btn-spinner"/>Creating...</>:<>✨ Create Account</>}</button>
              </form>
              <div className="register-footer">Already have an account?<Link to="/login"> Sign in</Link></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
export default Register;
