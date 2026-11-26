const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const intermediateDir = `${UA_DIR}\\intermediate`;
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';

// Phase 5: Guided tour generation
function buildTour() {
  const graphPath = `${intermediateDir}\\knowledge-graph.json`;
  const layersPath = `${intermediateDir}\\layers.json`;
  
  let graph, layers;
  try {
    const graphContent = fs.readFileSync(graphPath, 'utf8');
    const layersContent = fs.readFileSync(layersPath, 'utf8');
    graph = JSON.parse(graphContent);
    layers = JSON.parse(layersContent);
  } catch (e) {
    console.error(`Failed to read files: ${e.message}`);
    return;
  }
  
  console.log(`Building guided tour for: ConnectAI`);
  console.log(`Graph: ${graph.nodes.length} nodes, ${graph.edges.length} edges`);
  
  // Build tour steps based on analysis of the graph structure
  const tour = [
    {
      order: 1,
      title: "Project Overview",
      description: "ConnectAI is a full-stack social platform built with the MERN stack, evolving from the SocialEcho open-source project. It features user authentication, profiles, posts, comments, likes, communities, and AI-powered features.",
      nodeIds: ["file:README.md"]
    },
    {
      order: 2,
      title: "Application Entry Point",
      description: "The frontend entry point bootstraps the React application with Redux store, routes, and CSS initialization. The main application component mounts and provides the overall page structure.",
      nodeIds: ["file:client/src/index.jsx", "file:client/src/App.jsx"]
    },
    {
      order: 3,
      title: "Authentication Flow",
      description: "User authentication is handled by Passport.js with JWT strategy. The auth controller manages login, registration, and token verification. Protected routes ensure only authenticated users can access certain functionality.",
      nodeIds: [
        "file:server/controllers/auth.controller.js",
        "file:server/middlewares/auth/adminAuth.js",
        "file:server/middlewares/auth/decodeToken.js"
      ]
    },
    {
      order: 4,
      title: "User Profile & Discovery",
      description: "User profiles contain unique @username handles, biography, and profile information. The system supports case-insensitive partial name and username search with prefix-first ranking. User discovery enables finding other users by name or username prefix.",
      nodeIds: [
        "file:server/models/user.model.js",
        "file:server/controllers/user.controller.js"
      ]
    },
    {
      order: 5,
      title: "Post Creation & Management",
      description: "Users can create posts with text content and media. Posts support likes, comments, and saving. The post controller handles creation, retrieval, and deletion with role-based authorization. Community-scoped ownership ensures community members have appropriate access.",
      nodeIds: [
        "file:server/controllers/post.controller.js",
        "file:server/models/post.model.js",
        "file:server/middlewares/post/fileUpload.js",
        "file:server/middlewares/post/postConfirmation.js",
        "file:server/middlewares/post/userInputValidator.js"
      ]
    },
    {
      order: 6,
      title: "Community System",
      description: "Communities allow groups of users with shared interests to organize together. Community membership has scoped authorization for bans, moderator assignments, and moderation reports. Community reports have scoped access controls and dismissal authorization.",
      nodeIds: [
        "file:server/controllers/community.controller.js",
        "file:server/models/community.model.js",
        "file:server/models/rule.model.js"
      ]
    },
    {
      order: 7,
      title: "API Layer & Import Structure",
      description": "The API layer exposes REST endpoints through Express.js. The redux store centralizes state management with actions for authentication, posts, communities, and users. Import structure connects related modules across the codebase.",
      nodeIds: [
        "file:server/apiServices.js",
        "file:client/src/redux/actions/*.js",
        "file:client/src/redux/api/*.js",
        "file:client/src/redux/constants/*.js",
        "file:client/src/redux/reducers/*.js",
        "file:client/src/utils/authUtils.js",
        "file:client/src/utils/docTitle.js"
      ]
    },
    {
      order: 8,
      title: "Data Models & Schemas",
      description": "Mongoose schemas define the MongoDB document structure for users, posts, comments, communities, and other entities. Relationships between entities are modeled through references and nested schemas. Audit timestamps are automatically tracked.",
      nodeIds: [
        "file:server/models/user.model.js",
        "file:server/models/post.model.js",
        "file:server/models/comment.model.js",
        "file:server/models/community.model.js",
        "file:server/models/relationship.model.js"
      ]
    },
    {
      order: 9,
      title: "Infrastructure & Deployment",
      description": "Docker configuration for the classifier service defines the NLP pipeline deployment. Scripts handle administrative tasks like creating admins, moderators, and backfilling usernames. The classifier service processes content using Hugging Face, Perspective API, and TextRazor.",
      nodeIds: [
        "file:classifier_server/Dockerfile",
        "file:server/scripts/create-admin.js",
        "file:server/scripts/add-moderator.js",
        "file:server/scripts/add-community.js",
        "file:server/scripts/backfill-usernames.js",
        "file:server/scripts/remove-moderator.js",
        "file:server/scripts/backfill-media-storage.js",
        "file:server/scripts/add-rules.js"
      ]
    },
    {
      order: 10,
      title: "Configuration & Environment",
      description": "Application configuration includes database connections, Cloudinary media storage, passport JWT authentication, and environment-specific settings. Tailwind CSS configures the frontend styling system. Environment variables manage secrets and deployment settings.",
      nodeIds: [
        "file:server/config/database.js",
        "file:server/config/cloudinary.js",
        "file:server/config/passport.js",
        "file:client/tailwind.config.js",
        "file:client/package.json",
        "file:server/package.json",
        "file:.env.example"
      ]
    },
    {
      order: 11,
      title: "Documentation & References",
      description": "Project README and implementation plans provide onboarding guidance, architecture overview, and development roadmap. Screenshots and feature descriptions document the user experience and capabilities.",
      nodeIds: [
        "file:README.md",
        "file:IMPLEMENTATION_PLAN.md",
        "file:REVISED_IMPLEMENTATION_PLAN.md"
      ]
    }
  ];
  
  // Write tour output
  const tourPath = `${intermediateDir}\\tour.json`;
  fs.writeFileSync(tourPath, JSON.stringify(tour, null, 2));
  
  console.log(`\nTour building complete:`);
  console.log(`  Written to: ${tourPath}`);
  console.log(`  Tour steps: ${tour.length}`);
  
  // Print tour overview
  tour.forEach(step => {
    console.log(`  Step ${step.order}: ${step.title}`);
  });
  
  return tour;
}

// Run tour builder
console.log('=== Phase 5: Guided Tour ===');
const tour = buildTour();

console.log('\n=== Phase 5 Complete ===');