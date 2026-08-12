# ConnectAI

ConnectAI is a full-stack social platform built with the MERN stack and evolved from the open-source SocialEcho project. The project is being redesigned and extended into an AI-oriented social platform, with ongoing work focused on product modernization, backend security, user discovery, and AI-powered features.

## Live Demo

- **Live Application:** https://connectai-1.onrender.com
- **GitHub Repository:** https://github.com/ahmadfaizan18/ConnectAI

> Production deployment: React frontend on Render, Express/Node.js backend on Render, and MongoDB Atlas as the production database.

## Preview

### Sign In

![ConnectAI Sign In](screenshots/connectai-signin.png)

### Home Feed

![ConnectAI Home Feed](screenshots/connectai-home.png)

### Profile

![ConnectAI Profile](screenshots/connectai-profile.png)

## Features

- User registration and authentication
- JWT-based authentication with protected routes
- User profiles and profile discovery
- Unique `@username` system
- Case-insensitive partial name and username search
- Prefix-first search relevance ranking
- Posts, comments, likes, and saved posts
- Follow/unfollow functionality
- Communities and community membership
- Content reporting and moderation
- Admin and moderator dashboards
- Device management
- Email notification and password-reset workflows
- Automated content moderation
- Responsive React-based interface

## Recent Engineering Work

### Username-Based User Discovery

- Added required unique usernames to user accounts
- Backfilled usernames for existing users
- Added username validation and duplicate-username handling
- Added partial name/username search
- Added prefix-first search ranking: username prefix, name prefix, then substring match
- Removed email addresses from public user-search results
- Added `@username` display across profiles, search results, posts, comments, and navigation
- Added username support to signup and authentication responses

### Backend Security Hardening

- Server-side post ownership and role-based deletion authorization
- Community-scoped ban and unban authorization
- Community-scoped moderator assignment authorization
- Community-scoped moderation report access
- Authorization for report dismissal
- Validation of post/community relationships during report creation
- JWT-protected backend routes

## Deployment

| Component        | Technology                               | Deployment                   |
| ---------------- | ---------------------------------------- | ---------------------------- |
| Frontend         | React.js, Redux, Tailwind CSS            | Render Static Site           |
| Backend          | Node.js, Express.js                      | Render Web Service           |
| Database         | MongoDB, Mongoose                        | MongoDB Atlas                |
| Authentication   | JWT, Passport.js                         | Backend                      |
| Email            | Nodemailer                               | Backend                      |
| NLP / Moderation | Hugging Face, Perspective API, TextRazor | Backend / classifier service |

Environment-specific secrets and configuration are managed through Render environment variables and are not committed to the repository.

## Tech Stack

### Frontend

- React.js
- Redux
- Tailwind CSS
- Axios

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Passport.js

### AI / NLP

- Hugging Face Transformers
- Perspective API
- TextRazor
- Flask
- BART Large MNLI

### Other

- Nodemailer
- Crypto-js
- Multer

## Architecture

```text
                         ConnectAI
                            │
             ┌──────────────┴──────────────┐
             │                             │
        React Client                  Express API
        React + Redux                Node.js + REST
        Tailwind CSS                       │
             │                             │
             └──────────────┬──────────────┘
                            │
                       MongoDB Atlas
                            │
              ┌─────────────┴─────────────┐
              │                           │
        NLP / Moderation              Email Services
        APIs / Classifier               Nodemailer
```

## Running Locally

### Prerequisites

- Node.js
- MongoDB or MongoDB Atlas

### 1. Clone the Repository

```bash
git clone https://github.com/ahmadfaizan18/ConnectAI.git
cd ConnectAI
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files using the provided `.env.example` files.

Do not commit `.env` files, passwords, API keys, database credentials, or other secrets to the repository.

### 5. Start the Backend

```bash
cd server
npm start
```

The API runs on port `4000` by default.

### 6. Start the Frontend

Open a second terminal:

```bash
cd client
npm start
```

The frontend runs at:

```text
http://localhost:3000
```

## Project Structure

```text
ConnectAI/
├── client/              # React frontend
├── server/              # Express API and MongoDB integration
├── classifier_server/   # Optional NLP classification service
├── LICENSE
└── README.md
```

## Development Roadmap

- [x] Product rebranding and UI redesign
- [x] Backend authorization hardening
- [x] Username-based user discovery
- [x] Production deployment
- [ ] AI-assisted post creation
- [ ] AI-generated post and discussion summaries
- [ ] AI-suggested replies
- [ ] Topic extraction and intelligent discovery
- [ ] Semantic search
- [ ] AI-powered community recommendations
- [ ] Real-time notifications and messaging
- [ ] TypeScript migration
- [ ] Automated testing and CI
- [ ] Database and API performance optimization
- [ ] Dockerized production deployment

## Open Source Attribution

ConnectAI is derived from the open-source SocialEcho project by Neaz Mahmud.

Original project:

https://github.com/nz-m/SocialEcho

The original MIT license and copyright notice are preserved in this repository.

Copyright (c) 2023 Neaz Mahmud.

## License

This project preserves the original MIT License from SocialEcho.

See [LICENSE](LICENSE) for the complete license text.
