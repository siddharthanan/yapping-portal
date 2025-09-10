import React, { useState, useEffect } from 'react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

export default function App(){
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mood, setMood] = useState('😊');
  const [severity, setSeverity] = useState('low');
  const [grievances, setGrievances] = useState([]);
  const [message, setMessage] = useState(null);

  useEffect(()=>{
    if (user) fetchGrievances();
  }, [user]);

  async function register(){
    setMessage(null);
    const res = await fetch(API + '/register', {
      method: 'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ username, password })
    });
    const j = await res.json();
    if (res.ok) { setMessage('Registered — please login'); setMode('login'); }
    else setMessage(j.error || 'Error');
  }

  async function login(){
    setMessage(null);
    const res = await fetch(API + '/login', {
      method: 'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ username, password })
    });
    const j = await res.json();
    if (res.ok) { setUser({ id: j.userId, username: j.username }); setMessage('Logged in'); }
    else setMessage(j.error || 'Login failed');
  }

  async function submitGrievance(){
    if (!title) { setMessage('Add a title'); return; }
    const res = await fetch(API + '/grievance', {
      method: 'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ userId: user.id, title, description, mood, severity })
    });
    const j = await res.json();
    if (res.ok) {
      setMessage('Grievance sent — thank you');
      setTitle(''); setDescription(''); setMood('😊'); setSeverity('low');
      fetchGrievances();
    } else setMessage(j.error || 'Error');
  }

  async function fetchGrievances(){
    const res = await fetch(API + '/grievances/' + user.id);
    const j = await res.json();
    if (res.ok) setGrievances(j.grievances || []);
  }

  if (!user) return (
    <div style={{padding:40,fontFamily:'sans-serif',textAlign:'center'}}>
      <h1 style={{color:'hotpink'}}>Yapping Portal</h1>
      <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} /><br/><br/>
      <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /><br/><br/>
      {mode==='login' ? <>
        <button onClick={login}>Login</button>
        <button onClick={()=>setMode('register')}>Register</button>
      </> : <>
        <button onClick={register}>Create</button>
        <button onClick={()=>setMode('login')}>Back</button>
      </>}
      {message && <div style={{marginTop:10,color:'hotpink'}}>{message}</div>}
    </div>
  );

  return (
    <div style={{padding:40,fontFamily:'sans-serif'}}>
      <h1 style={{color:'hotpink'}}>Yapping Portal</h1>
      <div>Logged in as {user.username} <button onClick={()=>setUser(null)}>Logout</button></div>
      <h3>Submit Grievance</h3>
      <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} /><br/><br/>
      <textarea placeholder="What's bothering you?" value={description} onChange={e=>setDescription(e.target.value)} /><br/><br/>
      Mood: <select value={mood} onChange={e=>setMood(e.target.value)}>
        <option>😊</option><option>😢</option><option>😡</option><option>😴</option>
      </select>
      Severity: <select value={severity} onChange={e=>setSeverity(e.target.value)}>
        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
      </select><br/><br/>
      <button onClick={submitGrievance}>Send ❤️</button>
      {message && <div style={{marginTop:10,color:'hotpink'}}>{message}</div>}
      <h3>Your Submissions</h3>
      {grievances.map(g=>(
        <div key={g.id} style={{border:'1px solid pink',margin:'5px',padding:'5px'}}>
          <b>{g.title}</b> ({g.mood}) - {g.severity}<br/>
          {g.description}<br/>
          <small>{new Date(g.createdAt).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}
