import urllib.request
import json

def get_ip():
    try:
        with urllib.request.urlopen('https://api.ipify.org?format=json') as response:
            data = json.loads(response.read().decode())
            return data['ip']
    except Exception as e:
        return str(e)

if __name__ == "__main__":
    print(f"Current Public IP: {get_ip()}")
