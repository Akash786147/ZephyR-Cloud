import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await auth.register({ name, email, password });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000', fontFamily: "'Montserrat', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '40px', backgroundColor: '#1a1a1a', borderRadius: '16px', border: '1px solid #333' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 700, color: 'white', marginBottom: '8px', textAlign: 'center' }}>Create Account</h2>
        <p style={{ color: '#888', textAlign: 'center', marginBottom: '32px' }}>Start deploying in seconds</p>
        
        {error && <div style={{ padding: '12px', backgroundColor: 'rgba(255, 68, 68, 0.1)', color: '#ff4444', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', color: '#ccc', marginBottom: '8px', fontSize: '14px' }}>Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', padding: '12px', backgroundColor: '#333', border: 'none', borderRadius: '8px', color: 'white', outline: 'none' }}
              required 
            />
          </div>
          <div>
            <label style={{ display: 'block', color: '#ccc', marginBottom: '8px', fontSize: '14px' }}>Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '12px', backgroundColor: '#333', border: 'none', borderRadius: '8px', color: 'white', outline: 'none' }}
              required 
            />
          </div>
          <div>
            <label style={{ display: 'block', color: '#ccc', marginBottom: '8px', fontSize: '14px' }}>Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '12px', backgroundColor: '#333', border: 'none', borderRadius: '8px', color: 'white', outline: 'none' }}
              required 
            />
          </div>
          
          <button type="submit" style={{ marginTop: '10px', padding: '14px', backgroundColor: '#03a9f4', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '16px' }}>
            Register
          </button>
        </form>
        
        <p style={{ marginTop: '24px', textAlign: 'center', color: '#888', fontSize: '14px' }}>
          Already have an account? <Link to="/login" style={{ color: '#03a9f4', textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  );
}

