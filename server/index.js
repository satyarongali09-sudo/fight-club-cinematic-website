import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const directory = path.dirname(fileURLToPath(import.meta.url));
const app = createApp();
const distDirectory = path.resolve(directory, "../dist");
const port = env.port;

// A single production process serves the built React app and the private mail API.
app.use(express.static(distDirectory));
app.get(/.*/, (_request, response) => response.sendFile(path.join(distDirectory, "index.html")));

app.listen(port, () => console.log(`Fight Club server listening on http://localhost:${port}`));
