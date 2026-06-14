import React from 'react';
import{Navigate}from 'react-router-dom';
import{useAuth}from '../context/AuthContext';
const AdminRoute=({children})=>{
  const{user,loading,isAuthenticated}=useAuth();
  if(loading)return <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh',fontSize:24}}>Loading...</div>;
  if(!isAuthenticated)return <Navigate to='/login' replace/>;
  if(user?.role!=='admin')return <Navigate to='/dashboard' replace/>;
  return children;
};
export default AdminRoute;
