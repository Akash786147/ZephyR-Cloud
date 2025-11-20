import React from 'react';
import { Link } from 'react-router-dom';

// --- Asset Constants ---
const imgArtworkFeature1 = "https://www.figma.com/api/mcp/asset/47302b82-bdf2-47b4-bda7-7e90ca88bb1d";
const imgArtworkFeature2 = "https://www.figma.com/api/mcp/asset/30319acb-bf8d-46a0-9433-f439fc037100";
const imgLogoDummy = "https://www.figma.com/api/mcp/asset/53ae673b-2bc1-4a92-8f8b-7f10e2dee6c3";
const imgLogoDummy2 = "https://www.figma.com/api/mcp/asset/ec385fe4-3db3-41aa-aa38-f055196842cb";
const imgLogoDummy3 = "https://www.figma.com/api/mcp/asset/037d3402-fb5b-48a9-98e6-35c6c1313a28";
const img93276Converted = "https://www.figma.com/api/mcp/asset/2be0972b-5372-4b30-a241-bab4ec7d90b0";
const imgLogoDummy4 = "https://www.figma.com/api/mcp/asset/45738631-f39e-49c3-ae19-3417dae5419c";
const imgLogoDummy5 = "https://www.figma.com/api/mcp/asset/5363d881-0358-4885-9921-d15d0734e67a";
const imgArtworkBanner1 = "https://www.figma.com/api/mcp/asset/02168edb-66be-4ecb-a0d4-e8f102039dac";
const img1 = "https://www.figma.com/api/mcp/asset/ebe40563-4712-4a44-ae4c-6815db050fbf";
const imgGroup21 = "https://www.figma.com/api/mcp/asset/f319460f-48f8-4613-9e95-be05849d2fbd";
const imgAndroidSettings = "https://www.figma.com/api/mcp/asset/4b988f1c-e488-4dd7-8360-b19ce9791961";
const imgIcon = "https://www.figma.com/api/mcp/asset/f388b704-2323-4d7d-a747-9687f7aae2b2";
const img = "https://www.figma.com/api/mcp/asset/5c2ace82-4d3a-42ac-8c94-5e2db489a950";
const imgIcon1 = "https://www.figma.com/api/mcp/asset/aae91813-b958-4e9e-a85a-468f2dc88733";
const imgIcon2 = "https://www.figma.com/api/mcp/asset/feb3c827-12b4-4d73-a575-0e644b2e6e81";
const img2 = "https://www.figma.com/api/mcp/asset/faa3d372-d7ee-4f05-a7bb-f5c8d5f6051a";
const img3 = "https://www.figma.com/api/mcp/asset/b8f96912-5351-4ef9-a994-982a3b7ea324";
const img4 = "https://www.figma.com/api/mcp/asset/effab8ec-a74d-419c-8a11-6732c6d340ed";
const img5 = "https://www.figma.com/api/mcp/asset/4ab50c3e-7bf9-4bc8-9bcb-7396750c19e0";
const img8 = "https://www.figma.com/api/mcp/asset/6e516bfa-6438-4bb7-80cd-fbd89090f009";
const img10 = "https://www.figma.com/api/mcp/asset/8e911c00-b796-4f45-a9d9-2f9dffefcdf4";
const imgScreen = "https://www.figma.com/api/mcp/asset/4923dd46-ee5d-424b-b0f0-eb5be6898583";
const imgNav = "https://www.figma.com/api/mcp/asset/5bd024b3-98fc-4e2e-bf0b-bb2adc2f59d4";
const img9 = "https://www.figma.com/api/mcp/asset/d66d3d90-e67d-4370-973c-ac750fdf0bcb";

// --- Components ---

const Button = ({ children, variant = 'primary', className = '', style = {} }: any) => {
  const baseStyle = {
    padding: '12px 24px',
    borderRadius: '4px',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    cursor: 'pointer',
    border: 'none',
    fontSize: '16px',
    transition: 'all 0.2s ease',
    display: 'inline-block',
    fontFamily: "'Montserrat', sans-serif",
  };

  const variants: any = {
    primary: {
      backgroundColor: '#03a9f4',
      color: 'white',
      boxShadow: '0px 0px 3px 1px #b3e5fc',
    },
    secondary: {
      backgroundColor: 'transparent',
      color: '#b3e5fc',
      border: '1px solid #b3e5fc',
    },
    cta: {
      backgroundColor: '#ff9800',
      color: 'white',
      boxShadow: '0px 0px 3px 1px #ffe0b2',
    }
  };

  return (
    <button 
      style={{ ...baseStyle, ...variants[variant], ...style }}
      className={className}
      onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
      onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      {children}
    </button>
  );
};

const FeatureCard = ({ title, description, icon, borderColor = 'transparent' }: any) => (
  <div style={{
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '16px',
    padding: '40px 20px',
    textAlign: 'center',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    border: `2px solid ${borderColor}`,
    height: '100%',
    minHeight: '320px',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <h3 style={{ fontSize: '28px', fontWeight: 600, margin: 0 }}>{title}</h3>
    <p style={{ fontSize: '16px', lineHeight: '1.5', margin: 0 }}>{description}</p>
    <div style={{ width: '80px', height: '80px', marginTop: 'auto' }}>
      <img src={icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  </div>
);

const TestimonialCard = ({ text, author, role, avatar }: any) => (
  <div style={{
    backgroundColor: '#424242',
    borderRadius: '8px',
    padding: '40px',
    borderTop: '3px solid #03a9f4',
    position: 'relative',
    color: 'white',
    flex: 1,
    minWidth: '300px'
  }}>
    <div style={{ position: 'absolute', top: '-30px', left: '40px', width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #424242' }}>
      <img src={avatar} alt={author} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
    <div style={{ position: 'absolute', top: '40px', right: '40px', opacity: 0.2 }}>
      <img src={img9} alt="quote" style={{ width: '40px' }} />
    </div>
    <p style={{ fontSize: '16px', lineHeight: '1.6', marginTop: '30px', marginBottom: '20px' }}>{text}</p>
    <div>
      <h4 style={{ color: '#b3e5fc', fontSize: '16px', fontWeight: 600, margin: 0 }}>{author}</h4>
      <span style={{ fontSize: '14px', opacity: 0.8 }}>{role}</span>
    </div>
  </div>
);

export default function LandingPage() {
  const containerStyle = {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 20px',
    width: '100%',
  };

  return (
    <div style={{ backgroundColor: 'black', minHeight: '100vh', color: 'white', fontFamily: "'Montserrat', sans-serif", overflowX: 'hidden' }}>
      
      {/* --- Header --- */}
      <nav style={{ ...containerStyle, height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '1px' }}>ZephyR</span>
        </div>
        
        <div style={{ display: 'none', gap: '30px', alignItems: 'center' }} className="md-flex"> 
          {['Features', 'Pricing', 'Docs', 'Blog', 'Enterprise'].map(item => (
            <a key={item} href="#" style={{ color: 'white', textDecoration: 'none', fontSize: '16px', fontWeight: 500 }}>{item}</a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: 600, textTransform: 'uppercase' }}>Login</Link>
          <Link to="/register">
            <Button variant="cta">Register</Button>
          </Link>
          <img src={imgAndroidSettings} alt="settings" style={{ width: '24px', cursor: 'pointer' }} />
        </div>
      </nav>

      {/* --- Hero Section --- */}
      <header style={{ position: 'relative', minHeight: '800px', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#01579b', opacity: 0.2, zIndex: 0 }} />
        <div style={{ ...containerStyle, position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'center' }}>
          
          <div>
            <h1 style={{ fontSize: '48px', fontWeight: 700, lineHeight: 1.2, marginBottom: '24px' }}>
              Multi-Cloud Deployment<br/>Made Simple
            </h1>
            <p style={{ fontSize: '20px', lineHeight: 1.6, marginBottom: '40px', opacity: 0.9, maxWidth: '600px' }}>
              Automate builds, deployments and uptime monitoring—so you stay free from vendor lock-in and focus on shipping code faster.
            </p>
            <div style={{ display: 'flex', gap: '20px' }}>
              <Link to="/register">
                <Button>Start Deploying</Button>
              </Link>
              <Button variant="secondary">Learn More</Button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img src={imgArtworkBanner1} alt="Cloud Deployment" style={{ width: '100%', maxWidth: '600px', height: 'auto' }} />
          </div>
        </div>
      </header>

      {/* --- Stats / Features Bar --- */}
      <section style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '60px 0' }}>
        <div style={{ ...containerStyle, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '40px' }}>
          {[
            { title: 'Vendor-Agnostic', sub: 'Choose any cloud provider', color: '#03a9f4' },
            { title: 'Integrated Monitoring', sub: 'Real-time alerts & health checks', color: 'white' },
            { title: 'Secure & Reliable', sub: 'Encrypted & Automated', color: 'white' }
          ].map((item, i) => (
            <div key={i} style={{ flex: 1, minWidth: '250px', textAlign: 'center', padding: '0 20px', borderRight: i !== 2 ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
              <h3 style={{ fontSize: '24px', fontWeight: 700, color: item.color, marginBottom: '10px' }}>{item.title}</h3>
              <p style={{ fontSize: '16px', opacity: 0.7 }}>{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- Partners --- */}
      <section style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 600, marginBottom: '50px' }}>Our Partners</h2>
        <div style={{ ...containerStyle, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '60px', opacity: 0.5 }}>
          {[imgLogoDummy, imgLogoDummy2, imgLogoDummy3, img93276Converted, imgLogoDummy4, imgLogoDummy5].map((logo, i) => (
            <img key={i} src={logo} alt="partner" style={{ height: '50px', width: 'auto', objectFit: 'contain' }} />
          ))}
        </div>
      </section>

      {/* --- How It Works --- */}
      <section style={{ padding: '80px 0' }}>
        <div style={{ ...containerStyle }}>
          <h2 style={{ fontSize: '32px', fontWeight: 600, textAlign: 'center', marginBottom: '60px' }}>How It Works</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
            <FeatureCard 
              title="Connect Repo" 
              description="Link GitHub or GitLab in seconds"
              icon={imgIcon}
            />
            <FeatureCard 
              title="Automated Builds" 
              description="We detect your framework and create ready-to-deploy builds"
              icon={imgIcon2}
            />
            <FeatureCard 
              title="Cloud Deployment" 
              description="Select a provider and region; we handle the rest"
              icon={img}
              borderColor="#ff9800"
            />
            <FeatureCard 
              title="Monitor Uptime" 
              description="Get alerts when downtime occurs—no extra setup"
              icon={imgIcon1}
            />
          </div>
        </div>
      </section>

      {/* --- Feature Details --- */}
      <section style={{ padding: '100px 0' }}>
        <div style={{ ...containerStyle, display: 'flex', flexDirection: 'column', gap: '120px' }}>
          
          {/* Feature 1 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '80px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <img src={imgArtworkFeature1} alt="" style={{ width: '100%', height: 'auto' }} />
            </div>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h3 style={{ fontSize: '32px', fontWeight: 600, marginBottom: '20px' }}>Choose Your Cloud</h3>
              <p style={{ fontSize: '20px', lineHeight: 1.6, marginBottom: '30px', opacity: 0.9 }}>
                Select the provider and region that fits your needs—AWS, Google Cloud, or Azure. Deploy with complete control and no vendor lock-in
              </p>
              <Button>Learn More</Button>
            </div>
          </div>

          {/* Feature 2 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '80px', flexWrap: 'wrap-reverse' }}>
            <div style={{ flex: 1, minWidth: '300px', textAlign: 'right' }}>
              <h3 style={{ fontSize: '32px', fontWeight: 600, marginBottom: '20px' }}>Smart Deployment</h3>
              <p style={{ fontSize: '20px', lineHeight: 1.6, marginBottom: '30px', opacity: 0.9 }}>
                Frameworks like React, Next.js, and Django are detected automatically. Get optimized builds and cloud-ready deployments with zero configuration
              </p>
              <Button>Learn More</Button>
            </div>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <img src={imgArtworkFeature2} alt="" style={{ width: '100%', height: 'auto' }} />
            </div>
          </div>

        </div>
      </section>

      {/* --- Benefits / Uptime --- */}
      <section style={{ position: 'relative', padding: '100px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#01579b', opacity: 0.1 }} />
        <div style={{ ...containerStyle, position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <p style={{ color: '#03a9f4', fontWeight: 600, textTransform: 'uppercase', marginBottom: '10px' }}>Features</p>
          <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '30px' }}>UpTime Monitoring System</h2>
          <p style={{ fontSize: '20px', maxWidth: '800px', margin: '0 auto 60px', opacity: 0.9 }}>
            Real-time dashboard to track your application performance and health status across all providers.
          </p>
          
          <div style={{ position: 'relative', margin: '0 auto', maxWidth: '1000px' }}>
             <img src={imgNav} alt="nav" style={{ width: '100%', height: 'auto', marginBottom: '-4px' }} />
             <img src={imgScreen} alt="dashboard" style={{ width: '100%', height: 'auto', borderRadius: '0 0 8px 8px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }} />
          </div>
        </div>
      </section>

      {/* --- World Map --- */}
      <section style={{ padding: '100px 0', textAlign: 'center' }}>
        <div style={{ ...containerStyle }}>
          <img src={imgGroup21} alt="map" style={{ width: '100%', height: 'auto', opacity: 0.8 }} />
        </div>
      </section>

      {/* --- Testimonials --- */}
      <section style={{ padding: '80px 0 120px' }}>
        <div style={{ ...containerStyle }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <p style={{ color: '#03a9f4', fontWeight: 600, textTransform: 'uppercase', marginBottom: '10px' }}>Our customers said</p>
            <h2 style={{ fontSize: '36px', fontWeight: 700 }}>Testimonials</h2>
          </div>

          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            <TestimonialCard 
              author="John Doe" 
              role="CEO of company.com" 
              avatar={img8}
              text="Nam sollicitudin dignissim nunc, cursus ullamcorper eros vulputate sed. Vestibulum sit amet tortor sit amet libero lobortis semper at et odio."
            />
            <TestimonialCard 
              author="Jean Doe" 
              role="CTO of tech.io" 
              avatar={img10}
              text="Vestibulum faucibus eget erat eget pretium. Donec commodo convallis ligula, eget suscipit orci. Suspendisse potenti."
            />
          </div>
        </div>
      </section>

      {/* --- CTA Footer --- */}
      <section style={{ padding: '100px 0', background: 'linear-gradient(180deg, #000 0%, #01579b 100%)', textAlign: 'center' }}>
        <div style={{ ...containerStyle }}>
          <h2 style={{ fontSize: '48px', fontWeight: 700, marginBottom: '10px', color: '#b3e5fc' }}>1,234,567</h2>
          <p style={{ fontSize: '24px', marginBottom: '50px' }}>Users and Counting</p>
          
          <div style={{ backgroundColor: '#1a1a1a', padding: '60px', borderRadius: '16px', maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ fontSize: '32px', marginBottom: '30px' }}>What are you waiting for?</h3>
            <Link to="/register">
              <Button variant="cta" style={{ fontSize: '18px', padding: '16px 40px' }}>Get Started Now</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* --- Site Footer --- */}
      <footer style={{ backgroundColor: '#000', padding: '80px 0 40px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ ...containerStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px' }}>
          
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <img src={img1} alt="" style={{ width: '40px' }} />
              <span style={{ fontSize: '24px', fontWeight: 700 }}>ZephyR Cloud</span>
            </div>
            <p style={{ opacity: 0.6, lineHeight: 1.6 }}>
              Nam posuere accumsan porta. Integer id orci sed ante tincidunt tincidunt sit amet sed libero.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#03a9f4', fontWeight: 700, marginBottom: '20px' }}>COMPANY</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, opacity: 0.8, lineHeight: 2 }}>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>About Us</a></li>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>Careers</a></li>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>Blog</a></li>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>Contact</a></li>
            </ul>
          </div>

          <div>
             <h4 style={{ color: '#03a9f4', fontWeight: 700, marginBottom: '20px' }}>RESOURCES</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, opacity: 0.8, lineHeight: 2 }}>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>Documentation</a></li>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>API Reference</a></li>
              <li><a href="#" style={{ color: 'white', textDecoration: 'none' }}>Status</a></li>
            </ul>
          </div>

           <div>
             <h4 style={{ color: '#03a9f4', fontWeight: 700, marginBottom: '20px' }}>SOCIAL</h4>
            <div style={{ display: 'flex', gap: '20px' }}>
               <img src={img2} alt="fb" style={{ width: '24px', cursor: 'pointer' }} />
               <img src={img3} alt="tw" style={{ width: '24px', cursor: 'pointer' }} />
               <img src={img4} alt="ig" style={{ width: '24px', cursor: 'pointer' }} />
               <img src={img5} alt="in" style={{ width: '24px', cursor: 'pointer' }} />
            </div>
          </div>

        </div>
        <div style={{ textAlign: 'center', marginTop: '60px', opacity: 0.4, fontSize: '14px' }}>
          © 2024 ZephyR Theme. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
