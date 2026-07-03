import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Hardcoded to localhost for Phase 1; we will abstract this using Nginx later!
      const response = await fetch('/api/data');
      const json = await response.json();
      setData(json);
    } catch (error) {
      console.error("Error connecting to backend:", error);
      setData({ message: "Failed to connect to API backend tier." });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h1>Dockerized Multi-Tier Dashboard 🐳</h1>
      <hr style={{ margin: '2rem 0', opacity: 0.2 }} />
      
      <div style={{ background: '#222', color: '#fff', padding: '1.5rem', borderRadius: '8px' }}>
        <h3>Backend Response Status:</h3>
        {loading ? (
          <p>Connecting to backend API tier...</p>
        ) : (
          <div>
            <p><strong>Message:</strong> {data?.message}</p>
            {data?.counter && <p><strong>Random Live Metric:</strong> {data.counter}</p>}
          </div>
        )}
      </div>

      <button 
        onClick={fetchData} 
        style={{ marginTop: '1.5rem', padding: '0.75rem 1.5rem', cursor: 'pointer' }}
      >
        Trigger API Request
      </button>
    </div>
  )
}

export default App;