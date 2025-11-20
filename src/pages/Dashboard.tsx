import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { deployments } from '../lib/api';
import Layout from '../components/Layout';
import { FiBox, FiGitBranch, FiActivity, FiExternalLink, FiClock } from 'react-icons/fi';

export default function Dashboard() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deployments.list()
      .then(({ data }) => setItems(data.deployments))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div style={{ color: '#888' }}>Loading deployments...</div></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>Dashboard</h1>
        <Link to="/deploy" style={{ backgroundColor: '#03a9f4', color: 'white', padding: '10px 20px', borderRadius: '6px', textDecoration: 'none', fontWeight: 600 }}>
          + New Deployment
        </Link>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#1a1a1a', borderRadius: '16px', border: '1px dashed #333' }}>
          <FiBox size={48} style={{ color: '#333', marginBottom: '20px' }} />
          <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>No deployments yet</h3>
          <p style={{ color: '#888', marginBottom: '20px' }}>Deploy your first application in seconds.</p>
          <Link to="/deploy" style={{ color: '#03a9f4', textDecoration: 'none', fontWeight: 600 }}>Start Deploying &rarr;</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {items.map((item) => (
            <div key={item.id} style={{ backgroundColor: '#1a1a1a', borderRadius: '12px', border: '1px solid #333', padding: '24px', transition: 'transform 0.2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', backgroundColor: '#000', borderRadius: '8px' }}>
                    {item.sourceType === 'git' ? <FiGitBranch color="#03a9f4" /> : <FiBox color="#ff9800" />}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>{item.subdomain}</h3>
                    <span style={{ fontSize: '12px', color: '#888' }}>{item.sourceType === 'git' ? 'Git Repo' : 'Docker Image'}</span>
                  </div>
                </div>
                <StatusBadge status={item.containerStatus || 'unknown'} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                  <FiActivity size={14} /> 
                  <span>Port: {item.internalPort}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ccc' }}>
                  <FiClock size={14} /> 
                  <span>{new Date(item.deployedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                {item.accessUrl && (
                  <a href={item.accessUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px', backgroundColor: '#333', color: 'white', textDecoration: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 500 }}>
                    Visit <FiExternalLink size={12} />
                  </a>
                )}
                <Link to={`/deployments/${item.subdomain}`} style={{ flex: 1, textAlign: 'center', padding: '8px', border: '1px solid #333', color: 'white', textDecoration: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 500 }}>
                  Manage
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: any = {
    running: { bg: 'rgba(46, 204, 113, 0.1)', text: '#2ecc71' },
    exited: { bg: 'rgba(231, 76, 60, 0.1)', text: '#e74c3c' },
    created: { bg: 'rgba(241, 196, 15, 0.1)', text: '#f1c40f' },
    unknown: { bg: 'rgba(149, 165, 166, 0.1)', text: '#95a5a6' }
  };

  const style = colors[status.toLowerCase()] || colors.unknown;

  return (
    <span style={{ 
      padding: '4px 10px', 
      borderRadius: '20px', 
      fontSize: '11px', 
      fontWeight: 600, 
      textTransform: 'uppercase',
      backgroundColor: style.bg,
      color: style.text
    }}>
      {status}
    </span>
  );
}

