#!/usr/bin/env python3
import urllib.request
import sys

# Try Pollinations.ai with retry
prompt = "cute cream colored kitten wrapped in orange blanket holding glowing candle sitting on sofa with green plants background warm soft indoor lighting HD photography style"
url = f"https://image.pollinations.ai/prompt/{prompt.replace(' ', '%20')}?width=1024&height=1024&seed=42&nologo=true"

try:
    print(f"Downloading from: {url}")
    urllib.request.urlretrieve(url, "/home/node/.openclaw/workspace/generated_cat.jpg")
    print("Download complete")
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
