import React from 'react';
import{BrowserRouter as Router,Routes,Route,Navigate}from 'react-router-dom';
import{AuthProvider}from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import Dashboard from './pages/user/Dashboard';
import PizzaBuilder from './pages/user/PizzaBuilder';
import OrderStatus from './pages/user/OrderStatus';
import AdminDashboard from './pages/admin/AdminDashboard';
import Inventory from './pages/admin/Inventory';
import Orders from './pages/admin/Orders';
function App(){return(
  <AuthProvider><Router><Navbar/>
    <Routes>
      <Route path='/' element={<Navigate to='/login' replace/>}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/register' element={<Register/>}/>
      <Route path='/forgot-password' element={<ForgotPassword/>}/>
      <Route path='/reset-password/:token' element={<ResetPassword/>}/>
      <Route path='/verify-email/:token' element={<VerifyEmail/>}/>
      <Route path='/dashboard' element={<PrivateRoute><Dashboard/></PrivateRoute>}/>
      <Route path='/build-pizza' element={<PrivateRoute><PizzaBuilder/></PrivateRoute>}/>
      <Route path='/my-orders' element={<PrivateRoute><OrderStatus/></PrivateRoute>}/>
      <Route path='/admin' element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
      <Route path='/admin/inventory' element={<AdminRoute><Inventory/></AdminRoute>}/>
      <Route path='/admin/orders' element={<AdminRoute><Orders/></AdminRoute>}/>
      <Route path='*' element={<Navigate to='/login' replace/>}/>
    </Routes>
  </Router></AuthProvider>);}
export default App;
