import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deployments } from '../lib/api';
import Layout from '../components/Layout';
import { FiGithub, FiBox, FiCpu, FiTerminal } from 'react-icons/fi';

export default function Deploy() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sourceType, setSourceType] = useState<'git' | 'image'>('git');
  
  // Form State
  const [subdomain, setSubdomain] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [image, setImage] = useState('');
  const [branch, setBranch] = useState('main');
  const [internalPort, setInternalPort] = useState('3000');
  const [installCommand, setInstallCommand] = useState('');
  const [startCommand, setStartCommand] = useState('');
  
  const [envVars, setEnvVars] = useState<{key: string, value: string}[]>([{key: '', value: ''}]);

  const handleEnvChange = (index: number, field: 'key' | 'value', value: string) => {
    const newEnv = [...envVars];
    newEnv[index][field] = value;
    setEnvVars(newEnv);
  };

  const addEnvRow = () => setEnvVars([...envVars, {key: '', value: ''}]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Convert env array to object
    const envObject = envVars.reduce((acc: any, curr) => {
      if (curr.key) acc[curr.key] = curr.value;
      return acc;
    }, {});

    const payload: any = {
      subdomain,
      internalPort: parseInt(internalPort),
      env: envObject,
    };

    if (sourceType === 'git') {
      payload.repoUrl = repoUrl;
      payload.branch = branch;
      if (installCommand) payload.installCommand = installCommand;
      if (startCommand) payload.startCommand = startCommand;
    } else {
      payload.image = image;
    }

    try {
      await deployments.deploy(payload);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Deployment failed');
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '30px' }}>New Deployment</h1>

      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        
        {/* Source Selector */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', marginBottom: '12px', fontWeight: 600 }}>Source Type</label>
            <div style={{ display: 'flex', gap: '16px' }}>
              <SourceCard 
                active={sourceType === 'git'} 
                onClick={() => setSourceType('git')}
                icon={<FiGithub size={24} />}
                title="Git Repository"
                desc="Connect GitHub/GitLab"
              />
              <SourceCard 
                active={sourceType === 'image'} 
                onClick={() => setSourceType('image')}
                icon={<FiBox size={24} />}
                title="Docker Image"
                desc="Use existing registry image"
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {error && <div style={{ padding: '12px', backgroundColor: 'rgba(255, 68, 68, 0.1)', color: '#ff4444', borderRadius: '8px' }}>{error}</div>}

            <InputGroup label="Project Name (Subdomain)" value={subdomain} onChange={setSubdomain} placeholder="my-awesome-app" required />

            {sourceType === 'git' ? (
              <>
                <InputGroup label="Repository URL" value={repoUrl} onChange={setRepoUrl} placeholder="https://github.com/username/repo.git" required />
                <InputGroup label="Branch" value={branch} onChange={setBranch} placeholder="main" />
                
                <div style={{ padding: '20px', backgroundColor: '#1a1a1a', borderRadius: '8px', border: '1px solid #333' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', color: '#03a9f4' }}>
                    <FiTerminal /> <span style={{ fontWeight: 600 }}>Build Configuration</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <InputGroup label="Install Command" value={installCommand} onChange={setInstallCommand} placeholder="npm install" />
                    <InputGroup label="Start Command" value={startCommand} onChange={setStartCommand} placeholder="npm start" />
                  </div>
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>Leave empty to auto-detect based on project structure.</p>
                </div>
              </>
            ) : (
              <InputGroup label="Docker Image" value={image} onChange={setImage} placeholder="nginx:alpine" required />
            )}

            <InputGroup label="Internal Port" value={internalPort} onChange={setInternalPort} placeholder="3000" type="number" required />

            {/* Env Vars */}
            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: 600 }}>Environment Variables</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {envVars.map((env, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px' }}>
                    <input 
                      placeholder="KEY" 
                      value={env.key}
                      onChange={(e) => handleEnvChange(i, 'key', e.target.value)}
                      style={{ flex: 1, padding: '10px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '6px', color: 'white' }}
                    />
                    <input 
                      placeholder="VALUE" 
                      value={env.value}
                      onChange={(e) => handleEnvChange(i, 'value', e.target.value)}
                      style={{ flex: 1, padding: '10px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '6px', color: 'white' }}
                    />
                  </div>
                ))}
                <button type="button" onClick={addEnvRow} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#03a9f4', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                  + Add Variable
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                marginTop: '20px', padding: '16px', backgroundColor: loading ? '#333' : '#03a9f4', 
                color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px' 
              }}
            >
              {loading ? 'Deploying...' : 'Deploy Application'}
            </button>

          </form>
        </div>

        {/* Side Info */}
        <div style={{ width: '300px', display: 'block' }} className="hide-mobile">
          <div style={{ padding: '24px', backgroundColor: '#1a1a1a', borderRadius: '12px', border: '1px solid #333' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FiCpu /> Resource Specs
            </h3>
            <ul style={{ paddingLeft: '20px', color: '#888', fontSize: '14px', lineHeight: '1.8' }}>
              <li>1 vCPU / 1GB RAM</li>
              <li>Auto-SSL Enabled</li>
              <li>DDoS Protection</li>
              <li>Global CDN</li>
            </ul>
          </div>
        </div>

      </div>
    </Layout>
  );
}

function SourceCard({ active, onClick, icon, title, desc }: any) {
  return (
    <div 
      onClick={onClick}
      style={{ 
        flex: 1, padding: '20px', borderRadius: '12px', cursor: 'pointer',
        backgroundColor: active ? 'rgba(3, 169, 244, 0.1)' : '#1a1a1a',
        border: active ? '2px solid #03a9f4' : '1px solid #333',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ color: active ? '#03a9f4' : '#666', marginBottom: '10px' }}>{icon}</div>
      <div style={{ fontWeight: 600, marginBottom: '4px' }}>{title}</div>
      <div style={{ fontSize: '12px', color: '#666' }}>{desc}</div>
    </div>
  );
}

function InputGroup({ label, value, onChange, type = "text", ...rest }: any) {
  return (
    <div>
      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#ccc' }}>{label}</label>
      <input 
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        style={{ width: '100%', padding: '12px', backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: 'white', outline: 'none' }}
        {...rest}
      />
    </div>
  );
}

