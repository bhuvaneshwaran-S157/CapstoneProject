# PM Internship AI Allocator

A full-stack web application for intelligent internship allocation using AI-powered matching and career guidance.

## Tech Stack

- **Frontend**: React (JavaScript) + Tailwind CSS + Lucide-React
- **Backend**: Python FastAPI
- **Database**: MySQL
- **AI**: Google Gemini API (gemini-2.5-flash)
- **Charts**: Recharts

## Setup Instructions

### 1. Database Setup

1. Open MySQL Workbench
2. Run the `schema.sql` file to create the database and seed data
3. Default admin credentials:
   - Email: admin@pmis.gov.in
   - Password: admin123

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (optional)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env

# Edit .env file with your credentials:
# - DB_PASSWORD: Your MySQL password
# - GEMINI_API_KEY: Your Google Gemini API key
# - JWT_SECRET: Any random secret string

# Run the backend server
python main.py
```

Backend will run on: http://localhost:8000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the frontend
npm start
```

Frontend will run on: http://localhost:3000

## Default Login Credentials

### Admin
- Email: admin@pmis.gov.in
- Password: admin123

### Sample Students
- Email: priya.sharma@student.edu
- Password: password123

### Sample Companies
- Email: hr@techcorp.in
- Password: password123

(All sample accounts use password: password123)

## Features

### Student Portal
- AI-powered internship recommendations with match scores
- Apply to internships
- AI career mentor chatbot
- Mock interview with AI feedback
- Learning courses with blockchain certificates
- Application tracking

### Company Portal
- Post and manage internships
- View applicants with match scores
- Update application status
- Diversity analytics dashboard

### Admin Portal
- System statistics dashboard
- Approve/deactivate companies
- View system logs
- Manage students and companies

## API Documentation

Once the backend is running, visit: http://localhost:8000/docs

## Project Structure

```
Capstone/
├── schema.sql
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── auth.py
│   ├── matcher.py
│   ├── gemini_service.py
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── pages/
    │   ├── App.jsx
    │   └── index.js
    ├── package.json
    └── tailwind.config.js
```

## Notes

- Ensure MySQL is running before starting the backend
- Get your Gemini API key from: https://makersuite.google.com/app/apikey
- All passwords in seed data are hashed with bcrypt
- Frontend runs on port 3000, backend on port 8000
