from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
import mmh3
import codecs
import shodan

app = FastAPI()

# Allow your React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SHODAN_API_KEY = "ew3LrreY7q2cwzBznJ4kG6uWiQwJzDQZ"

@app.get("/scan")
def scan(url: str):
    # 1. Setup the Tor Proxy (Standard port for Tor service)
    proxies = {
        'http': 'socks5h://127.0.0.1:9050',
        'https': 'socks5h://127.0.0.1:9050'
    }
    
    try:
        # 2. Extract Favicon
        target_url = f"{url.rstrip('/')}/favicon.ico"
        response = requests.get(target_url, proxies=proxies, timeout=20)
        
        # 3. Hash the Icon
        favicon = codecs.encode(response.content, 'base64')
        hash_value = mmh3.hash(favicon)
        
        # 4. Search Shodan
        api = shodan.Shodan(SHODAN_API_KEY)
        results = api.search(f"http.favicon.hash:{hash_value}")
        
        if results['total'] > 0:
            match = results['matches'][0]
            # THE CORRECT RETURN BLOCK (Inside the function)
            return {
                "status": "De-anonymized",
                "ip": match['ip_str'],
                "location": f"{match.get('location', {}).get('city', 'Unknown')}, {match.get('location', {}).get('country_name', 'Unknown')}",
                "org": match.get('org', 'Unknown'),
                "lat": match.get('location', {}).get('latitude', 0),
                "lon": match.get('location', {}).get('longitude', 0)
            }
        else:
            return {
                "status": "Clean", 
                "ip": "No Match Found", 
                "location": "Shielded", 
                "org": "None",
                "lat": 0,
                "lon": 0
            }

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)