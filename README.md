# Mini Social

A small social feed built for the 3W Full Stack Internship, Round 1. People can sign up, post text or images, and like and comment on any post.

## Features

- Email and password signup and login (bcrypt password hashes, JWT sessions)
- Posts with text, an image, or both
- Public feed, newest first, with cursor pagination
- Likes and comments that update at once, with the usernames saved
- Responsive layout for phone and desktop

## Tech stack

React (Vite), Material UI, Node.js, Express, MongoDB (Mongoose)

## Folders

```
backend/   Express API, models and tests
frontend/  React app
```

## Run it locally

You need Node.js 22 or newer and a MongoDB connection string.

```bash
cd backend
cp .env.example .env    # then fill in your values
npm install
npm run dev
```

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Run the API tests with `npm test` in `backend/`. They use a temporary in-memory database.

## API

| Method | Path | Login | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | No | Create an account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/posts?limit=10&before=<id>` | No | Read the feed |
| POST | `/api/posts` | Yes | Create a post |
| PUT / DELETE | `/api/posts/:id/like` | Yes | Like / unlike |
| POST | `/api/posts/:id/comments` | Yes | Add a comment |

## Database

There are only two collections, `users` and `posts`. Likes (usernames) and comments are stored inside each post. Images are made smaller in the browser and saved in the post, because Render's free disk is not permanent.

## Deploy

| Part | Service | Root directory | Settings |
| --- | --- | --- | --- |
| Backend | Render web service | `backend` | Build `npm install`, start `npm start`. Set `MONGODB_URI`, `JWT_SECRET` and `CLIENT_URL` |
| Frontend | Vercel | `frontend` | Vite preset. Set `VITE_API_URL` to the Render address |
