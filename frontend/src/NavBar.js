import React from 'react';
// ⚠️ Import Link component for navigation
import { Link } from 'react-router-dom';

function NavBar() {
  const linkStyle = {
    padding: '10px 15px',
    textDecoration: 'none',
    color: 'white',
    fontWeight: 'bold',
  };

  return (
    <nav style={{ 
      backgroundColor: '#282c34', 
      padding: '10px 20px', 
      marginBottom: '20px',
      display: 'flex',
      justifyContent: 'center',
    }}>
      {/* Use Link to navigate without full page refresh */}
      <Link to="/" style={linkStyle}>
        🏠 Home
      </Link>
      <Link to="/monitor" style={linkStyle}>
        🩺 Website Monitor Checker
      </Link>
      <Link to="/site-checker" style={linkStyle}>
        🔎 Site Checker
      </Link>
      <Link to="/seo-tracer" style={linkStyle}>
        📈 SEO Tracer
      </Link>
    </nav>
  );
}

export default NavBar;