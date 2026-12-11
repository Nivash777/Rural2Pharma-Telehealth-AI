# Rural2Pharma & TeleHealth AI

**Healthcare Within Everyone's Reach.**  
Rural2Pharma & TeleHealth AI is a MERN-stack telehealth platform connecting rural patients with doctors through digital consultations, symptom reporting, medical image uploads, appointment booking, and downloadable digital prescriptions.

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, jsPDF, Socket.IO Client
- **Backend:** Node.js, Express.js, Mongoose (MongoDB / MongoDB Atlas), JWT, bcryptjs, Multer, Socket.IO

## User Roles
Only two roles are supported:
- **Patient**
- **Doctor**

## Environment Variables (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/rural2pharma
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
```
Replace `MONGODB_URI` with your MongoDB Atlas connection string when deploying or connecting to Atlas.

## Setup & Running Locally

### 1. Backend
```bash
cd rural2pharma/backend
npm install
npm run seed   # Seeds demo Patient & Doctor accounts
npm run dev    # Starts backend on http://localhost:5000
```

### 2. Frontend
```bash
cd rural2pharma/frontend
npm install
npm run dev    # Starts frontend on http://localhost:5173
```

## Demo Credentials
- **Patient:** `patient@rural2pharma.com` / `Patient@123`
- **Doctor:** `doctor@rural2pharma.com` / `Doctor@123`

## Future Integrations (Placeholders Ready)
- **Google Gemini API:** `POST /api/symptoms/ai-chat` and `GEMINI_API_KEY` are prepared for future AI health assistant responses.
- **ML Skin Image Classification:** Uploaded medical images are stored with `Awaiting ML Integration` status for future TensorFlow / MobileNetV2 / PAD-UFES-20 integration.
- **WebRTC Video Consultation:** Socket.IO signaling is implemented in `backend/src/server.js` and `frontend/src/pages/VideoConsultation.jsx` using STUN (`stun:stun.l.google.com:19302`). Production deployments across restrictive NATs should add a TURN server.
