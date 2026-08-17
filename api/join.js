import { createApp } from "../server/app.js";

// Vercel invokes this Express application only for POST /api/join.
// It reuses the local controller, validation, member ID, and email services.
const app = createApp();

export default app;
