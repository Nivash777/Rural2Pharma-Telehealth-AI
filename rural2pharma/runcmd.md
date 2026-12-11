BACKEND

cd D:\Rural2Pharma\rural2pharma\backend
npm install
Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue |
 ForEach-Object {
     Stop-Process -Id $_.OwningProcess -Force
 }
npm run dev




FRONTEND

cd D:\Rural2Pharma\rural2pharma\frontend
npm run dev



ML

cd D:\Rural2Pharma\rural2pharma\ml-service
.\.venv\Scripts\Activate.ps1
python -m uvicorn app:app --host 127.0.0.1 --port 8001
Invoke-RestMethod http://127.0.0.1:8001/health