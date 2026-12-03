# Smart Todo List

A full-stack Todo List homework project using HTML, CSS, vanilla JavaScript Fetch API, Node.js, Express, MongoDB, and AWS.

## Features
- Create, read, update, delete tasks (CRUD)
- Mark tasks complete/incomplete
- Search tasks
- Filter all / pending / completed
- MongoDB persistence
- Responsive frontend

## Project structure
```
smart-todo-list/
  backend/
    models/Task.js
    routes/tasks.js
    server.js
    package.json
    .env.example
    .gitignore
  frontend/
    index.html
    styles.css
    app.js
```

## 1. Requirements
Install Node.js LTS and Git. Create a MongoDB Atlas cluster and database user.

## 2. Configure backend
Open a terminal in `backend`:
```bash
npm install
```
Copy `.env.example` to `.env` and fill in your MongoDB connection string:
```env
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/smart_todo?retryWrites=true&w=majority
```
Never commit `.env` or share your database password.

Start backend:
```bash
npm run dev
```
API health check: http://localhost:5000/api/health

## 3. Run frontend
For local development, open `frontend/index.html` in a browser. The API URL defaults to `http://localhost:5000/api`.
You can also use VS Code Live Server.

## 4. API endpoints
- `GET /api/tasks` list tasks
- `POST /api/tasks` create task
- `PATCH /api/tasks/:id` update title/description/dueDate/priority/completed
- `DELETE /api/tasks/:id` delete task

## 5. GitHub
From the project root:
```bash
git init
git add .
git commit -m "Build Smart Todo List"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-todo-list.git
git push -u origin main
```

## 6. AWS deployment (high-level)
Deploy the backend to an AWS service such as EC2 or Elastic Beanstalk, and deploy the frontend as a static site using AWS S3 + CloudFront. Set `MONGODB_URI` as a server environment variable in AWS. Update `API_BASE_URL` in `frontend/app.js` to your deployed API URL, then redeploy the frontend.
Do not expose MongoDB credentials in frontend code. Configure CORS to allow your deployed frontend domain.

## Important
This starter is for learning. Before public production use, add authentication, rate limiting, stricter validation, HTTPS, and monitoring.
