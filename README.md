# Skillex: web app

Skillex helps people nearby trade skills. You list what you can teach and what you want to learn, find matches on a map, send a follow request, and then talk in chat rooms, share posts and watch short courses.

This is the React app. The server is in [semester-6-project-backend](https://github.com/malharshah04/semester-6-project-backend).

## Features

- Sign up and sign in with email or Google
- Map of people near you, with search by area and skill
- Follow requests, followers and public profiles
- Private messages and a chat room for each skill
- Posts with images, likes and comments
- Course videos grouped by skill, and an alumni map
- Document upload for getting a profile verified
- Admin pages for users, reports and documents

## How it works

```mermaid
flowchart LR
    U[You in the browser] --> W[React app]
    W -->|sign in| A[Firebase Authentication]
    W -->|requests with a login token| B[Skillex backend]
    W -->|map tiles| O[OpenStreetMap]
    B --> D[(Cloud Firestore)]
    B --> S[(Firebase Storage)]
```

Signing up and finding someone:

```mermaid
sequenceDiagram
    actor U as You
    participant W as Web app
    participant F as Firebase Authentication
    participant B as Backend
    U->>W: Name, email and password
    W->>F: Create the account
    F-->>W: Firebase token
    W->>B: POST /api/signup
    B-->>W: Skillex login token
    U->>W: Open Matching
    W->>B: GET /api/users/matchmaking/your-email
    B-->>W: People near you
    U->>W: Send a follow request
    W->>B: POST /api/users/send-follow-request
```

## Libraries

| Library | What it does here |
| --- | --- |
| react, react-dom, react-scripts | The app and its build tools |
| react-router-dom | Pages |
| axios | Requests to the backend |
| firebase | Email and Google sign-in |
| leaflet, react-leaflet | Maps |
| framer-motion | Animations |
| react-icons | Icons |
| socket.io-client | Listens for user list changes on the admin page |

They are all in `package.json`, so `npm install` gets them. There is no `requirements.txt`, because that file is for Python.

## Start the project

You need [Node.js](https://nodejs.org) 20 or newer.

1. Start the [backend](https://github.com/malharshah04/semester-6-project-backend) first. Its README covers the database.

2. Get this project and install the libraries:

   ```bash
   git clone https://github.com/malharshah04/semester-6-project-frontend.git
   cd semester-6-project-frontend
   npm install
   ```

3. Copy `.env.example` to `.env`. On Windows use `copy .env.example .env`, and on macOS or Linux use `cp .env.example .env`.

4. Fill in `.env`. `REACT_APP_API_URL` is the backend's address, `http://localhost:5000` on your own computer. The Firebase values are in the Firebase console under Project settings > Your apps.

5. Start it:

   ```bash
   npm start
   ```

The app opens at http://localhost:3000. To make a production build, run `npm run build`.

## Firebase and database setup

The app and the backend must use the same Firebase project.

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a web app to it.
2. Under Authentication > Sign-in method, turn on Email/Password and Google.
3. Follow the database steps in the [backend README](https://github.com/malharshah04/semester-6-project-backend#database-setup). This app never talks to the database directly.

### Where each value goes

In the Firebase console, open Project settings > General > Your apps. Copy each value into `.env`, in the main project folder:

| In Firebase | In `.env` |
| --- | --- |
| `apiKey` | `REACT_APP_FIREBASE_API_KEY` (required) |
| `authDomain` | `REACT_APP_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `REACT_APP_FIREBASE_PROJECT_ID` |
| `storageBucket` | `REACT_APP_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `REACT_APP_FIREBASE_APP_ID` |
| `measurementId` | `REACT_APP_FIREBASE_MEASUREMENT_ID` |

Restart `npm start` after you change this file. If you host the site, add the same names under your host's environment variables and deploy again.

## Project structure

```
public/               Icons, images and the loading video
src/App.js            Page addresses
src/config.js         Backend address
src/firebaseConfig.js Firebase sign-in
src/pages/            One file per page, with its styles
.env.example          Settings to copy to .env
```

| Address | Page |
| --- | --- |
| `/`, `/about`, `/features` | Public pages |
| `/login`, `/signup` | Sign in and sign up |
| `/user`, `/profile`, `/createpost` | Feed, profile and posts |
| `/matching`, `/chatrooms`, `/courses`, `/alumni` | Map, chat, videos and alumni |
| `/admin`, `/managereport`, `/verified` | Admin |

## Known limits

- The admin page listens for live updates over Socket.IO, but the backend doesn't send them yet. Reload the page to see changes.
- `src/App.test.js` is still the create-react-app sample and doesn't test Skillex.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
