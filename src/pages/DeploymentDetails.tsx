import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { deployments } from '../lib/api';
import Layout from '../components/Layout';
import { FiPlay, FiSquare, FiTrash2, FiTerminal, FiExternalLink } from 'react-icons/fi';

export default function DeploymentDetails() {
  const { subdomain } = useParams();
  const navigate = useNavigate();
  const [deployment, setDeployment] = useState<any>(null);
  const [logs, setLogs] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDetails = () => {
    if (!subdomain) return;
    deployments.get(subdomain)
      .then(({ data }) => setDeployment(data.deployment))
      .catch(console.error);
  };

  const fetchLogs = () => {
    if (!subdomain) return;
    deployments.logs(subdomain)
      .then(({ data }) => setLogs(data.logs))
      .catch(console.error);
  };

  useEffect(() => {
    if (subdomain) {
      fetchDetails();
      fetchLogs();
      const interval = setInterval(() => {
        fetchDetails();
        fetchLogs(); // Poll logs/status every 5s
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [subdomain]);

  const handleAction = async (action: 'start' | 'stop' | 'delete') => {
    if (!subdomain) return;
    try {
      if (action === 'delete') {
        if (confirm('Are you sure? This cannot be undone.')) {
          await deployments.delete(subdomain);
          navigate('/dashboard');
        }
      } else if (action === 'stop') {
        await deployments.stop(subdomain);
      } else {
        await deployments.start(subdomain);
      }
      fetchDetails();
    } catch (err) {
      console.error(err);
    }
  };

  if (!deployment) return <Layout>Loading...</Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <h1 style={{ fontSize: '32px', fontWeight: 700, margin: 0 }}>{deployment.subdomain}</h1>
            <StatusBadge status={deployment.containerStatus || 'unknown'} />
          </div>
          <a href={deployment.accessUrl || `http://${deployment.host}`} target="_blank" rel="noreferrer" style={{ color: '#03a9f4', display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}>
            {deployment.accessUrl || `https://${deployment.host}`} <FiExternalLink size={14} />
          </a>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => handleAction('start')} disabled={deployment.running} style={{ padding: '10px 20px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: deployment.running ? 0.5 : 1 }}>
            <FiPlay /> Start
          </button>
          <button onClick={() => handleAction('stop')} disabled={!deployment.running} style={{ padding: '10px 20px', backgroundColor: '#f1c40f', color: 'black', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: !deployment.running ? 0.5 : 1 }}>
            <FiSquare fill="black" size={14} /> Stop
          </button>
          <button onClick={() => handleAction('delete')} style={{ padding: '10px 20px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* Logs Panel */}
        <div style={{ backgroundColor: '#1a1a1a', borderRadius: '12px', border: '1px solid #333', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '500px' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #333', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FiTerminal /> <span style={{ fontWeight: 600 }}>Live Logs</span>
          </div>
          <pre style={{ flex: 1, overflow: 'auto', padding: '20px', margin: 0, fontFamily: 'monospace', fontSize: '13px', color: '#ccc', lineHeight: 1.5 }}>
            {logs || 'No logs available...'}
          </pre>
        </div>

        {/* Details Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <InfoCard title="Source" value={deployment.repoUrl || deployment.image} label={deployment.sourceType} />
          <InfoCard title="Internal Port" value={deployment.internalPort} />
          <InfoCard title="Created At" value={new Date(deployment.deployedAt).toLocaleString()} />
          
          {deployment.env && (
            <div style={{ backgroundColor: '#1a1a1a', borderRadius: '12px', border: '1px solid #333', padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: '#888', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Environment Variables</h3>
              {Object.keys(deployment.env).map(key => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span style={{ fontWeight: 600 }}>{key}</span>
                  <span style={{ color: '#888' }}>******</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function InfoCard({ title, value, label }: any) {
  return (
    <div style={{ backgroundColor: '#1a1a1a', borderRadius: '12px', border: '1px solid #333', padding: '20px' }}>
      <h3 style={{ fontSize: '14px', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>{title}</h3>
      <div style={{ fontSize: '16px', fontWeight: 500, wordBreak: 'break-all' }}>
        {value} {label && <span style={{ fontSize: '12px', padding: '2px 6px', backgroundColor: '#333', borderRadius: '4px', marginLeft: '8px' }}>{label}</span>}
      </div>
    </div>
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
      padding: '6px 12px', 
      borderRadius: '20px', 
      fontSize: '12px', 
      fontWeight: 700, 
      textTransform: 'uppercase',
      backgroundColor: style.bg,
      color: style.text
    }}>
      {status}
    </span>
  );
}

