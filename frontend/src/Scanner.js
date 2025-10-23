import React, { useState } from 'react';
import axios from 'axios';

// The Flask API endpoint (must match the Flask port: 5000)
const API_ENDPOINT = 'http://127.0.0.1:5000/api/scan'; 

const Scanner = () => {
  // State variables to manage UI and data
  const [urlsInput, setUrlsInput] = useState('');
  const [results, setResults] = useState([]);
  const [statusMessage, setStatusMessage] = useState('Ready.');
  const [isLoading, setIsLoading] = useState(false);

  // --- Core Scan Logic: Fetches data from the Flask API ---
  const startScan = async () => {
    // 1. Split and clean raw input
    let urls = urlsInput.split(/\r?\n/)
      .map(url => url.trim())
      .filter(url => 
          url.length > 2 &&
          url.includes('.') &&
          !url.includes(' ') &&
          !url.startsWith('/')
      );

    // 2. Normalize and Prepend scheme (http/https)
    urls = urls.map(url => {
        let cleanedUrl = url.trim().toLowerCase();
        if (cleanedUrl.match(/^https?:\/\//i)) {
            return cleanedUrl; 
        }
        return `https://${cleanedUrl}`;
    });

    if (urls.length === 0) {
      setStatusMessage('Please paste at least one valid URL to begin scanning. (Must be a domain and contain a dot, e.g., google.com)');
      return;
    }

    setIsLoading(true);
    setResults([]);
    setStatusMessage(`Scanning ${urls.length} sites...`);

    try {
      const response = await axios.post(API_ENDPOINT, { urls });
      const scanResults = response.data;
      setResults(scanResults);
      setStatusMessage('Scan complete! Generating report...');
    } catch (error) {
      console.error("Scan Failed:", error);
      setStatusMessage(`ERROR: Scan failed. Details: ${error.message}. Ensure the Flask server is running.`);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Rendering Helpers ---
  const getRowClasses = (type) => {
    switch (type) {
      case 'working': return 'scan-row working-row';
      case 'broken': return 'scan-row broken-row';
      case 'warning': return 'scan-row warning-row';
      default: return '';
    }
  };

  const SummaryCard = ({ label, count, colorClass }) => (
    <div className={`summary-card ${colorClass}`}>
        <p className="card-label">{label}</p>
        <p className="card-count">{count}</p>
    </div>
  );

  const summaryData = results.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, { working: 0, broken: 0, warning: 0 });
  
  const totalSites = results.length;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="header-title">Instant Website Health & WHOIS Checker</h1>
        <p className="header-subtitle">React Frontend communicating with Python/Flask API.</p>
      </header>

      {/* Input Area */}
      <div className="input-group">
        <label htmlFor="url-input" className="input-label">Paste URLs (one per line):</label>
        <textarea 
          id="url-input" 
          rows="8" 
          value={urlsInput}
          onChange={(e) => setUrlsInput(e.target.value)}
          className="url-textarea" 
          placeholder="e.g., https://google.com\nhttps://ytdaa.in/"
        ></textarea>
      </div>

      {/* The Scan Button */}
      <button 
        onClick={startScan} 
        disabled={isLoading}
        className={`scan-button ${isLoading ? 'loading-button' : 'default-button'}`}
      >
        <span id="button-text">{isLoading ? 'Scanning...' : 'Start Server-Side Scan'}</span>
        {isLoading && <div className="loading-spinner"></div>}
      </button>

      {/* Status Message */}
      <div className={`status-message ${statusMessage.startsWith('ERROR') ? 'error-message' : 'default-message'}`}>
        {statusMessage}
      </div>

      <hr className="divider" />

      {/* Results Panel */}
      {results.length > 0 && (
        <div id="results-panel" className="results-panel">
          <h2 className="section-title">Scan Summary</h2>
          
          <div className="summary-cards-grid" id="summary-cards">
            <SummaryCard label="Total Sites" count={totalSites} colorClass="card-indigo" />
            <SummaryCard label="Working (2xx)" count={summaryData.working} colorClass="card-green" />
            <SummaryCard label="Warnings/Errors" count={summaryData.warning} colorClass="card-yellow" />
            <SummaryCard label="Broken (4xx/5xx)" count={summaryData.broken} colorClass="card-red" />
          </div>

          <h2 className="section-title table-header">Detailed Status Log</h2>
          <div className="table-container">
            <table className="status-table">
              <thead>
                <tr className="table-header-row">
                  <th className="table-header-cell">#</th>
                  <th className="table-header-cell">URL</th>
                  <th className="table-header-cell">HTTP Health Status</th>
                  <th className="table-header-cell">WHOIS Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((item, index) => (
                  <tr key={index} className={getRowClasses(item.type)} data-status={item.type}>
                    <td className="table-data-cell data-medium">{index + 1}</td>
                    <td className="table-data-cell data-url">
                      <a href={item.url} target="_blank" rel="noopener noreferrer">{item.url}</a>
                    </td>
                    <td className="table-data-cell data-text">{item.status}</td>
                    <td className="table-data-cell data-text">
                      <div className="whois-detail"><strong>Registrar:</strong> {item.registrar}</div>
                      <div className="whois-detail"><strong>Created:</strong> {item.creation_date}</div>
                      <div className="whois-detail"><strong>Expires:</strong> {item.expiration_date}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
