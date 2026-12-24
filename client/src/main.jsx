import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import App from './App.jsx';
import './styles.css';

function Root() {
  // The static build puts the content in the page; otherwise it comes from the API.
  const [data, setData] = useState(window.__PORTFOLIO__ || null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setFailed(false);
    fetch('/api/portfolio')
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(setData)
      .catch(() => setFailed(true));
  };
  useEffect(() => { if (!data) load(); }, []);

  if (data) return <App data={data} />;
  if (failed) return (
    <div className="status">
      <p>The content didn’t load. Check that the server is running and that data/portfolio.json is valid JSON.</p>
      <button onClick={load}>Try again</button>
    </div>
  );
  return null;
}
createRoot(document.getElementById('root')).render(<Root />);
