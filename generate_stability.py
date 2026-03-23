#!/usr/bin/env python3
import urllib.request
import urllib.parse
import json
import io

boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"

body = (
    f"--{boundary}\r\n"
    f"Content-Disposition: form-data; name=\"prompt\"\r\n\r\n"
    f"cute cream colored kitten wrapped in orange blanket holding glowing candle sitting on sofa with green plants background warm soft indoor lighting HD photography style\r\n"
    f"--{boundary}\r\n"
    f"Content-Disposition: form-data; name=\"output_format\"\r\n\r\n"
    f"jpeg\r\n"
    f"--{boundary}--\r\n"
).encode('utf-8')

url = "https://api.stability.ai/v2beta/stable-image/generate/core"
headers = {
    "Authorization": "Bearer sk-ant-api03-test",
    "Accept": "image/*",
    "Content-Type": f"multipart/form-data; boundary={boundary}"
}

req = urllib.request.Request(url, data=body, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=60) as response:
        content = response.read()
        with open("/home/node/.openclaw/workspace/generated_cat.jpg", "wb") as f:
            f.write(content)
        print(f"Image saved, size: {len(content)} bytes")
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code}")
    print(f"Response: {e.read().decode()[:500]}")
except Exception as e:
    print(f"Error: {e}")
