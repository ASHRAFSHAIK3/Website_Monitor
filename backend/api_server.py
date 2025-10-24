import requests
import time
import json
from datetime import datetime
from flask import Flask, request, jsonify
from urllib.parse import urlparse
import whois 
from flask_cors import CORS # NEW: Import CORS for cross-origin requests

# --- Configuration (Used by the server) ---
FORBIDDEN_KEYWORDS = [
    "account suspended", 
    "domain parking", 
    "suspended page", 
    "default web page",
    "web host default page"
]
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
}

app = Flask(__name__)
CORS(app) # CRITICAL: Initialize CORS to allow requests from the React frontend (e.g., http://localhost:3000)

# --------------------------------------------------------------------------------------
# --- Core WHOIS Logic ---
# --------------------------------------------------------------------------------------

def get_whois_errors():
    """Dynamically checks and returns the correct WHOIS error classes."""
    errors = []
    if hasattr(whois, 'PywhoisError'):
        errors.append(whois.PywhoisError)
    if hasattr(whois, 'WhoisError'):
        errors.append(whois.WhoisError)
    
    return tuple(errors) if errors else Exception 


def check_whois_details(url):
    """Checks the WHOIS details for a given URL's domain with absolute safety."""
    
    domain = None
    try:
        parsed_url = urlparse(url)
        domain = parsed_url.netloc if parsed_url.netloc else parsed_url.path.split('/')[0]

        if domain:
            if domain.startswith('www.'):
                domain = domain[4:]
            
            if not domain or '.' not in domain:
                 return {"registrar": "Invalid Domain", "creation_date": "N/A", "expiration_date": "N/A"}
        else:
            return {"registrar": "N/A", "creation_date": "N/A", "expiration_date": "N/A"}

    except Exception as e:
        print(f"Domain parsing failed: {e}")
        return {"registrar": "Domain Parse Error", "creation_date": "N/A", "expiration_date": "N/A"}

    try:
        w = whois.whois(domain) 
        
        def safe_extract(data):
            if isinstance(data, list):
                data = data[0]
            if isinstance(data, datetime):
                return data.strftime('%Y-%m-%d')
            return str(data).strip() if data else "Unknown"

        registrar_name = safe_extract(w.registrar)
        
        return {
            "registrar": registrar_name if registrar_name != "Unknown" else "N/A",
            "creation_date": safe_extract(w.creation_date),
            "expiration_date": safe_extract(w.expiration_date),
        }

    except get_whois_errors():
        return {"registrar": "Not Registered", "creation_date": "N/A", "expiration_date": "N/A"}
    
    except Exception as e:
        print(f"CRITICAL WHOIS FAILURE for {domain}: {e.__class__.__name__} - {e}")
        return {"registrar": "WHOIS Lookup Failed", "creation_date": "N/A", "expiration_date": "N/A"}


# --------------------------------------------------------------------------------------
# --- Core Website Checking Logic ---
# --------------------------------------------------------------------------------------

def check_website_status(url, session):
    """Checks a single website's status securely on the server side."""
    if not url or url.isspace():
        return {"status": "⚠️ Empty URL", "type": "warning"}

    url = url.strip()
    if not url.startswith('http'):
        url = 'https://' + url 

    try:
        with session.get(url, timeout=10, allow_redirects=True, headers=HEADERS, stream=True) as response: 
            
            if not 200 <= response.status_code < 300:
                if 300 <= response.status_code < 400:
                     return {"status": f"🟡 Redirect (Status: {response.status_code})", "type": "warning"}
                else:
                    return {"status": f"❌ Broken (Status: {response.status_code})", "type": "broken"}
            
            content_chunk = response.content[:102400].decode('utf-8', errors='ignore').lower()

            for keyword in FORBIDDEN_KEYWORDS:
                if keyword in content_chunk:
                    return {"status": "⚠️ Content Error (Status: 200 but Suspended/Parked Content)", "type": "warning"}

            return {"status": f"✅ Working (Status: {response.status_code})", "type": "working"}
            
    except requests.exceptions.Timeout:
        return {"status": "⚠️ Timeout (10 seconds exceeded)", "type": "warning"}
    except requests.exceptions.ConnectionError:
        return {"status": "⚠️ Connection Error (DNS or Network Fail)", "type": "warning"}
    except Exception as e:
        return {"status": f"❌ Unknown Error: {e.__class__.__name__}", "type": "broken"}


# --------------------------------------------------------------------------------------
# --- Flask API Endpoints ---
# --------------------------------------------------------------------------------------

@app.route('/api/scan', methods=['POST'])
def scan_websites():
    """Receives URLs from the frontend and returns scan results as JSON."""
    data = request.get_json()
    urls = data.get('urls', [])
    
    if not urls:
        return jsonify({"error": "No URLs provided for scanning."}), 400

    results = []
    session = requests.Session()
    
    for url in urls:
        time.sleep(0.3) 
        
        status_data = check_website_status(url, session)
        whois_data = check_whois_details(url)
        
        combined_data = {
            'url': url,
            **status_data,
            **whois_data
        }
        results.append(combined_data)
    
    session.close()
    return jsonify(results)

# Root route to confirm API is running
@app.route('/')
def api_root():
    return jsonify({"status": "Web Monitoring API running", "endpoint": "/api/scan"})


if __name__ == '__main__':
    print("----------------------------------------------------------------------")
    print("WEB API READY. Running on http://127.0.0.1:5000")
    print("----------------------------------------------------------------------")
    app.run(debug=True, port=5000)
from flask import Flask
from flask_cors import CORS

# Initialize your Flask app
app = Flask(__name__) 

# CRUCIAL: Replace the placeholder with your actual Vercel URL
# You can also use "*" for development/testing, but specify the URL for production.
CORS(app, origins=["https://web-checker.vercel.app"]) 

# ... rest of your Flask routes ...
