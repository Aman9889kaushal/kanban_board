# Kanban Board (Jira-style) - DnD Improved

This project is a Jira-style Kanban app (backend + frontend) with improved drag-and-drop behavior.
It includes backend (Express + MongoDB + Socket.io) and frontend (React + Redux + react-beautiful-dnd).

Quick run:

Backend:
```
cd backend
cp .env.example .env
# set MONGO_URI in .env (e.g. mongodb://localhost:27017/kanban)
npm install
npm run dev
```

Frontend:
```
cd frontend
npm install
npm start
```

Open http://localhost:3000
