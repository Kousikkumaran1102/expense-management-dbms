import json
import urllib.request

url = 'http://127.0.0.1:8000/api/v1/users/register'
data = json.dumps({'name':'testuser_cli3','email':'testcli3@example.com','password':'testpass123'}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type':'application/json'})
try:
    resp = urllib.request.urlopen(req, timeout=10)
    print('STATUS', resp.getcode())
    print(resp.read().decode())
except Exception as e:
    print('ERROR', repr(e))
    try:
        body = e.read().decode()
        print('BODY:', body)
    except Exception:
        pass
