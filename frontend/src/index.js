import React from 'react';
import ReactDOM from 'react-dom/client';
// ⚠️ 1. Import necessary components from React Router
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Import your page components
import Scanner from './Scanner'; 
// Fix the case-sensitivity warning here:
import LandingPage from './Landingpage'; 
import SiteChecker from './SiteChecker'; 
import SEOTracer from './SEOTracer'; 
import NavBar from './NavBar'; // ⚠️ Import the new NavBar component

// Import your global styles
import './index.css'; 


// ⚠️ 2. Create the main App component to manage the layout and routing
const App = () => {
  return (
    // 3. Wrap everything in BrowserRouter
    <BrowserRouter>
      {/* The navigation bar should appear on all pages */}
      <NavBar /> 
      
      {/* Routes define the paths for your application */}
      <Routes>
        {/* Path "/" is the Landing Page (Home) */}
        <Route path="/" element={<LandingPage />} /> 

        {/* Path "/monitor" is the Scanner (Website Monitor Checker) */}
        <Route path="/monitor" element={<Scanner />} /> 

        {/* Path for Site Checker */}
        <Route path="/site-checker" element={<SiteChecker />} /> 

        {/* Path for SEO Tracer */}
        <Route path="/seo-tracer" element={<SEOTracer />} /> 

        {/* Optional: Fallback for 404 Not Found pages */}
        <Route path="*" element={<h1>404: Page Not Found</h1>} />
      </Routes>
    </BrowserRouter>
  );
};


// Find the root element in index.html and initialize React
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {/* 4. Render the App component which handles all the routing */}
    <App /> 
  </React.StrictMode>
);

// Note: You can delete the unused warning/serviceWorker imports if they were in your original file.