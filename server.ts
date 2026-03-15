import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import fs from "fs";
import twilio from "twilio";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Database setup
const db = new Database("database.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS films (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL, -- 'film', 'short', 'cartoon', 'reel'
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    director TEXT DEFAULT 'Satyajit Rathod',
    duration TEXT,
    genre TEXT,
    release_year INTEGER,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    film_id INTEGER,
    user_name TEXT,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(film_id) REFERENCES films(id)
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Multer setup for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

app.use(express.json());
app.use("/uploads", express.static("uploads"));

// API Routes
app.get("/api/films", (req, res) => {
  const category = req.query.category;
  let films;
  if (category) {
    films = db.prepare("SELECT * FROM films WHERE category = ? ORDER BY created_at DESC").all(category);
  } else {
    films = db.prepare("SELECT * FROM films ORDER BY created_at DESC").all();
  }
  res.json(films);
});

app.get("/api/films/:id", (req, res) => {
  const film = db.prepare("SELECT * FROM films WHERE id = ?").get(req.params.id);
  if (film) {
    res.json(film);
  } else {
    res.status(404).json({ error: "Film not found" });
  }
});

app.post("/api/films/:id/view", (req, res) => {
  db.prepare("UPDATE films SET views = views + 1 WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/films/:id/like", (req, res) => {
  db.prepare("UPDATE films SET likes = likes + 1 WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/films/:id/comments", (req, res) => {
  const comments = db.prepare("SELECT * FROM comments WHERE film_id = ? ORDER BY created_at DESC").all(req.params.id);
  res.json(comments);
});

app.post("/api/films/:id/comments", (req, res) => {
  const { user_name, comment } = req.body;
  db.prepare("INSERT INTO comments (film_id, user_name, comment) VALUES (?, ?, ?)").run(req.params.id, user_name, comment);
  res.json({ success: true });
});

// Contact Form Submission
app.post("/api/contact", async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }

  try {
    db.prepare("INSERT INTO submissions (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)").run(
      name, email, phone, subject, message
    );

    // Send WhatsApp Notification (Async)
    sendWhatsAppNotification(name, email, message, subject, phone);
    
    // Send Email Notification (Async)
    sendEmailNotification(name, email, message, subject, phone);

    res.json({ success: true, message: "Submission saved successfully!" });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).json({ error: "Failed to save submission." });
  }
});

async function sendWhatsAppNotification(name: string, email: string, message: string, subject?: string, phone?: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const toWhatsAppNumber = process.env.MY_WHATSAPP_NUMBER || 'whatsapp:+919579997001'; 
  const fromWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

  if (!accountSid || !authToken) {
    console.warn("Twilio SID or Token not configured. Skipping WhatsApp notification.");
    return;
  }

  const client = twilio(accountSid, authToken);

  try {
    const body = `*New Contact Form Submission!*\n\n*Name:* ${name}\n*Email:* ${email}\n*Phone:* ${phone || 'N/A'}\n*Subject:* ${subject || 'N/A'}\n*Message:* ${message}`;
    
    await client.messages.create({
      body,
      from: fromWhatsAppNumber,
      to: toWhatsAppNumber,
    });
    console.log("WhatsApp notification sent successfully.");
  } catch (error) {
    console.error("Error sending WhatsApp notification:", error);
  }
}

async function sendEmailNotification(name: string, email: string, message: string, subject?: string, phone?: string) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_PASS;
  const recipientEmail = 'satyajitrathod55@gmail.com';

  if (!gmailUser || !gmailPass) {
    console.warn("Gmail credentials not configured. Skipping email notification.");
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  const mailOptions = {
    from: gmailUser,
    to: recipientEmail,
    subject: `New Contact Form Submission: ${subject || 'No Subject'}`,
    text: `
      New Contact Form Submission!
      
      Name: ${name}
      Email: ${email}
      Phone: ${phone || 'N/A'}
      Subject: ${subject || 'N/A'}
      
      Message:
      ${message}
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email notification sent successfully.");
  } catch (error) {
    console.error("Error sending email notification:", error);
  }
}

// Admin: Get Submissions
app.get("/api/admin/submissions", (req, res) => {
  try {
    const submissions = db.prepare("SELECT * FROM submissions ORDER BY created_at DESC").all();
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch submissions." });
  }
});

// Admin routes
app.post("/api/admin/upload", upload.fields([{ name: "video" }, { name: "thumbnail" }]), (req, res) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const { title, description, category, director, duration, genre, release_year } = req.body;
  
  const video_url = files["video"] ? `/uploads/${files["video"][0].filename}` : "";
  const thumbnail_url = files["thumbnail"] ? `/uploads/${files["thumbnail"][0].filename}` : "";

  const info = db.prepare(`
    INSERT INTO films (title, description, category, video_url, thumbnail_url, director, duration, genre, release_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, description, category, video_url, thumbnail_url, director, duration, genre, release_year);

  res.json({ success: true, id: info.lastInsertRowid });
});

app.delete("/api/admin/films/:id", (req, res) => {
  const film = db.prepare("SELECT * FROM films WHERE id = ?").get(req.params.id) as any;
  if (!film) {
    return res.status(404).json({ error: "Film not found" });
  }

  // Delete files from disk
  if (film.video_url) {
    const videoPath = path.join(process.cwd(), film.video_url.startsWith("/") ? film.video_url.slice(1) : film.video_url);
    if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
  }
  if (film.thumbnail_url) {
    const thumbnailPath = path.join(process.cwd(), film.thumbnail_url.startsWith("/") ? film.thumbnail_url.slice(1) : film.thumbnail_url);
    if (fs.existsSync(thumbnailPath)) fs.unlinkSync(thumbnailPath);
  }

  // Delete from DB
  db.prepare("DELETE FROM comments WHERE film_id = ?").run(req.params.id);
  db.prepare("DELETE FROM films WHERE id = ?").run(req.params.id);

  res.json({ success: true });
});

// AI Generation Placeholder (Frontend will call Gemini directly, but we can have a proxy if needed)
// For now, we'll let the frontend handle Gemini calls.

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
