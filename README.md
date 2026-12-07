# ZSA Campus Portal

Express portal with MongoDB backed student and teacher record APIs.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to a reachable MongoDB database.
3. Add `ADMIN_USERNAME` and `ADMIN_PASSWORD` to `.env`.
4. Run `npm start` and open `http://localhost:3000`.

`npm start` runs `CampusPortal/server.js`. The older root app remains available with `npm run start:legacy`.

## Deploy on Render with MongoDB Atlas

Connect this GitHub repository's `main` branch to a Render **Web Service**, using the repository root as its root directory. Set the build command to `npm install` and the start command to `npm start`.

In the Render service's environment settings, add:

- `MONGODB_URI`: the Atlas connection string for the `studentDB` database. Use a database user with only the access this app needs.
- `ADMIN_USERNAME`: a username for the protected admin pages and record APIs.
- `ADMIN_PASSWORD`: a long, unique password for those pages and APIs.

Keep these values in Render's environment settings or a local `.env` file. Do not commit credentials. `.gitignore` excludes `.env` files. In Atlas, allow network access from the Render service using the outbound IP information shown for that service.

Render can redeploy from `main` when new commits are pushed. The `/health` endpoint returns `{"status":"ok","database":"connected"}` only while the app can see MongoDB; set `/health` as the Render health check path if desired.

## Data and access

The `/admin` pages and `/api/students` and `/api/teachers` endpoints require the `ADMIN_USERNAME` and `ADMIN_PASSWORD` Basic Auth credentials. If they are missing, those routes stay unavailable. Student and teacher CRUD records are stored in the database named in `MONGODB_URI`.

The student, teacher, and staff dashboard pages currently contain sample content. They do not yet provide individual accounts or load grades and enrollment records from MongoDB. Use sample records only until those pages have role based sign-in and access controls.
