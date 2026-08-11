# ConnectAI

ConnectAI is a full-stack social platform built with the MERN stack and currently being evolved into an AI-powered social experience.

The project started from the open-source [SocialEcho](https://github.com/nz-m/SocialEcho) codebase and is being substantially redesigned and extended through multiple development phases.

## Preview

### Sign In

![ConnectAI Sign In](screenshots/connectai-signin.png)

### Home Feed

![ConnectAI Home Feed](screenshots/connectai-home.png)

### Profile

![ConnectAI Profile](screenshots/connectai-profile.png)

## Current Status

**Phase 1 — Rebranding & UI Redesign: Complete**

The current version includes a redesigned ConnectAI identity and interface while retaining the existing application's core social functionality.

### Current Functionality

- User authentication and profiles
- Posts, comments, likes, and saved posts
- Follow/unfollow functionality
- Communities and community membership
- Content reporting and moderation
- Admin and moderator dashboards
- Context-based authentication
- Device management
- Email notifications
- Automated content moderation

### ConnectAI Development Roadmap

- [ ] Strengthen authentication and authorization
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
          ┌────────────┴────────────┐
          │                         │
     React Client              Express API
     React + Redux            Node.js + REST
     Tailwind CSS                    │
          │                          │
          └──────────────┬───────────┘
                         │
                     MongoDB
                         │
             ┌───────────┴───────────┐
             │                       │
        NLP/Moderation          Email Services
        APIs / Classifier        Nodemailer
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

Do not commit `.env` files or API keys to the repository.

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

The frontend runs on:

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

ConnectAI is being developed incrementally while modernizing the inherited codebase.

The long-term goal is to combine a conventional social platform with AI-assisted creation, discovery, moderation, and conversation intelligence.

Major planned areas include:

- Authentication and authorization improvements
- AI-powered social features
- Real-time communication
- TypeScript migration
- Automated testing
- Database and API optimization
- Containerization and deployment

## Open Source Attribution

ConnectAI is derived from the open-source SocialEcho project by Neaz Mahmud.

Original project:

https://github.com/nz-m/SocialEcho

The original MIT license and copyright notice are preserved in this repository.

Copyright (c) 2023 Neaz Mahmud.

## License

This project preserves the original MIT License from SocialEcho.

See [LICENSE](LICENSE) for the complete license text.
