# RentNaija Assistant (demo)

A chatbot for property search and basic safety FAQs.
Built with React, FastAPI and the Google Gemini API.
Uses two fake DEMO listings. Work in progress.

## Run locally
Backend (needs `backend/.env` containing `GEMINI_API_KEY`):

    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload

Frontend (second terminal):

    cd frontend
    npm install
    npm run dev