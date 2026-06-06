import express from "express";
import path from "path";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import { createServer as createViteServer } from "vite";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Default Cloudinary credentials provided by user
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "dl3qjnhlb";
const API_KEY = process.env.CLOUDINARY_API_KEY || "847863573549526";
const API_SECRET = process.env.CLOUDINARY_API_SECRET || "HoaG0BXN0IQwdxa_CImeT_OwbiU";

// Initialize Cloudinary SDK
cloudinary.config({
  cloud_name: CLOUD_NAME,
  api_key: API_KEY,
  api_secret: API_SECRET,
  secure: true,
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use increased file upload limits to allow high-resolution mobile photos
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // API endpoint for secure backend-mediated upload
  app.post("/api/upload", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "No image payload present in the request body" });
      }

      console.log("Receiving image upload request (Base64 data target)");

      // Upload base64 image data directly to Cloudinary
      const uploadResult = await cloudinary.uploader.upload(image, {
        folder: "bring_them_home_reports",
      });

      console.log("Cloudinary image upload complete: ", uploadResult.secure_url);

      return res.json({ url: uploadResult.secure_url });
    } catch (error: any) {
      console.error("Cloudinary upload failed on the backend:", error);
      return res.status(500).json({ error: error?.message || "Cloudinary upload failed" });
    }
  });

  const DATA_DIR = path.join(process.cwd(), 'data');
  const DB_FILE = path.join(DATA_DIR, 'shared-db.json');

  const DEFAULT_DB = {
    posts: [],
    reports: [],
    sightings: [],
  };

  async function initializeDatabase() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      await fsPromises.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    }
  }

  async function readDatabase() {
    try {
      const raw = await fsPromises.readFile(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (error) {
      return DEFAULT_DB;
    }
  }

  async function writeDatabase(data: any) {
    await fsPromises.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  await initializeDatabase();

  app.get('/api/posts', async (req, res) => {
    const db = await readDatabase();
    return res.json(db.posts || []);
  });

  app.post('/api/posts', async (req, res) => {
    const { post } = req.body;
    if (!post) {
      return res.status(400).json({ error: 'Missing post payload' });
    }

    const db = await readDatabase();
    db.posts = [post, ...(db.posts || [])];
    await writeDatabase(db);
    return res.status(201).json(post);
  });

  app.put('/api/posts/:id', async (req, res) => {
    const { id } = req.params;
    const { updates } = req.body;
    if (!updates) {
      return res.status(400).json({ error: 'Missing updates payload' });
    }

    const db = await readDatabase();
    const postIndex = (db.posts || []).findIndex((item: any) => item.id === id);
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }

    db.posts[postIndex] = { ...db.posts[postIndex], ...updates };
    await writeDatabase(db);
    return res.json(db.posts[postIndex]);
  });

  app.delete('/api/posts/:id', async (req, res) => {
    const { id } = req.params;
    const db = await readDatabase();
    db.posts = (db.posts || []).filter((item: any) => item.id !== id);
    await writeDatabase(db);
    return res.json({ success: true });
  });

  app.get('/api/reports', async (req, res) => {
    const db = await readDatabase();
    return res.json(db.reports || []);
  });

  app.post('/api/reports', async (req, res) => {
    const { report } = req.body;
    if (!report) {
      return res.status(400).json({ error: 'Missing report payload' });
    }

    const db = await readDatabase();
    db.reports = [report, ...(db.reports || [])];
    await writeDatabase(db);
    return res.status(201).json(report);
  });

  app.put('/api/reports/:id', async (req, res) => {
    const { id } = req.params;
    const { updates } = req.body;
    if (!updates) {
      return res.status(400).json({ error: 'Missing updates payload' });
    }

    const db = await readDatabase();
    const reportIndex = (db.reports || []).findIndex((item: any) => item.id === id);
    if (reportIndex === -1) {
      return res.status(404).json({ error: 'Report not found' });
    }

    db.reports[reportIndex] = { ...db.reports[reportIndex], ...updates };
    await writeDatabase(db);
    return res.json(db.reports[reportIndex]);
  });

  app.delete('/api/reports/:id', async (req, res) => {
    const { id } = req.params;
    const db = await readDatabase();
    db.reports = (db.reports || []).filter((item: any) => item.id !== id);
    await writeDatabase(db);
    return res.json({ success: true });
  });

  app.get('/api/sightings', async (req, res) => {
    const db = await readDatabase();
    return res.json(db.sightings || []);
  });

  app.post('/api/sightings', async (req, res) => {
    const { sighting } = req.body;
    if (!sighting) {
      return res.status(400).json({ error: 'Missing sighting payload' });
    }

    const db = await readDatabase();
    db.sightings = [sighting, ...(db.sightings || [])];
    await writeDatabase(db);
    return res.status(201).json(sighting);
  });

  app.put('/api/sightings/:id', async (req, res) => {
    const { id } = req.params;
    const { updates } = req.body;
    if (!updates) {
      return res.status(400).json({ error: 'Missing updates payload' });
    }

    const db = await readDatabase();
    const index = (db.sightings || []).findIndex((item: any) => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Sighting not found' });
    }

    db.sightings[index] = { ...db.sightings[index], ...updates };
    await writeDatabase(db);
    return res.json(db.sightings[index]);
  });

  app.delete('/api/sightings/:id', async (req, res) => {
    const { id } = req.params;
    const db = await readDatabase();
    db.sightings = (db.sightings || []).filter((item: any) => item.id !== id);
    await writeDatabase(db);
    return res.json({ success: true });
  });

  // Serve Vite in development mode as middleware, or static build folder in production
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode under Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode serving statically compiled bundles...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
