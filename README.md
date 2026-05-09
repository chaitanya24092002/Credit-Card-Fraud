# SecurePay AI - Credit Card Fraud Detection (MERN + ML)

SecurePay AI is a full-stack web application that detects fraudulent credit card transactions using a Python machine learning service integrated with a MERN stack app.

## Tech Stack

- Frontend: React.js, Tailwind CSS, React Router, Axios, Recharts, Socket.IO client
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt
- ML Service: FastAPI, Scikit-learn, Pandas, NumPy

## Project Structure

```text
SecurePay AI/
  backend/
  frontend/
  ml-model/
```

## Features

- User authentication (`/signup`, `/login`) with JWT
- Role-based access (User/Admin)
- Fraud prediction API (`/predict-fraud`) integrated with ML service
- Transaction listing, filtering, pagination, and deletion
- Fraud-only transactions endpoint and downloadable CSV report
- CSV upload for bulk transaction analysis
- Real-time fraud alert notifications using Socket.IO
- Admin dashboard with global stats and suspicious user blocking
- Responsive React dashboard with dark/light mode

## Backend APIs

- `POST /api/signup`
- `POST /api/login`
- `POST /api/predict-fraud`
- `GET /api/transactions`
- `GET /api/fraud-transactions`
- `DELETE /api/transaction/:id`
- `POST /api/upload-csv`
- `GET /api/download-report`
- `GET /api/admin/stats` (admin)
- `GET /api/admin/users` (admin)
- `PATCH /api/admin/block-user/:id` (admin)

## Setup Instructions

### 1) Clone / open project

Use this workspace directly in Cursor.

### 2) Configure environment variables

Backend:

```bash
cd backend
copy .env.example .env
```

Frontend:

```bash
cd ../frontend
copy .env.example .env
```

### 3) Install and run backend

```bash
cd backend
npm install
npm run dev
```

### 4) Install and run frontend

```bash
cd frontend
npm install
npm run dev
```

### 5) Install and run ML service

```bash
cd ml-model
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python train_model.py
uvicorn app:app --reload --port 8000
```

## ML Model Metrics

The ML service exposes metrics at:

- `GET http://127.0.0.1:8000/metrics`

Returned metrics include:

- Accuracy
- Precision
- Recall
- F1-score
- Confusion matrix

## Notes for Beginners

- The model is trained on synthetic transaction data generated in `ml-model/train_model.py`.
- Fraud prediction uses both model probability and rule-based signals (hybrid approach).
- Update `.env` values before production deployment.
