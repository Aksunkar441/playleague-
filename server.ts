import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

const app = express();
const PORT = 3000;

app.use(express.json());

const DATA_FILE = path.join(process.cwd(), "emails-db.json");

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "playleague2025";

// Initialize Supabase Client on the server-side with process.env
const rawSupabaseUrl = process.env.SUPABASE_URL || "https://mjpkgjnhvgigpcnhbnmd.supabase.co";
// Sanitize URL by removing /rest/v1/ and any trailing slashes to guarantee correct base URL format
const SUPABASE_URL = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

let supabase: ReturnType<typeof createClient> | null = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  console.log(`Supabase client initialized successfully on the server with sanitized URL: ${SUPABASE_URL}`);
} else {
  console.warn("Supabase on-server credentials (SUPABASE_URL and SUPABASE_ANON_KEY) aren't fully configured. Direct database storage will skip until configured.");
}

interface EmailRecord {
  email: string;
  createdAt: string;
}

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
}

// Authentication middleware
const requireAdminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Требуется авторизация" });
  }
  const password = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: "Неверный пароль доступа" });
  }
  next();
};

app.post("/api/admin/verify", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, message: "Авторизация пройдена" });
  }
  return res.status(403).json({ error: "Неверный пароль доступа" });
});

app.post("/api/emails", async (req, res) => {
  const { email } = req.body;
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "Неверный адрес электронной почты" });
  }

  const cleanedEmail = email.trim();

  try {
    // 1. If Supabase is configured, insert to the 'subscribers' table
    if (supabase) {
      const { error: supabaseError } = await (supabase
        .from("subscribers") as any)
        .insert([{ email: cleanedEmail }]);

      if (supabaseError) {
        console.error("Supabase insert error:", supabaseError);
        // Clean error message on duplicate check
        if (
          supabaseError.code === "23505" || 
          supabaseError.message?.toLowerCase().includes("duplicate") || 
          supabaseError.message?.toLowerCase().includes("already exists")
        ) {
          return res.status(400).json({ error: "Этот email уже зарегистрирован!" });
        }
        return res.status(500).json({ error: `Ошибка Supabase: ${supabaseError.message}` });
      }
    }

    // 2. Also register the email in our local backup database for the Admin Panel viewer compatibility
    let emails: EmailRecord[] = [];
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, "utf-8");
        emails = JSON.parse(data);
      }
    } catch (readError) {
      console.warn("Could not read local backup database:", readError);
    }

    if (!emails.some(e => e.email.toLowerCase() === cleanedEmail.toLowerCase())) {
      const newRecord: EmailRecord = {
        email: cleanedEmail,
        createdAt: new Date().toISOString(),
      };
      emails.push(newRecord);
      fs.writeFileSync(DATA_FILE, JSON.stringify(emails, null, 2), "utf-8");
    }

    return res.json({ success: true, message: "Вы успешно зарегистрировались!" });
  } catch (error: any) {
    console.error("Error writing to emails:", error);
    return res.status(500).json({ error: error.message || "Ошибка сервера при отправке" });
  }
});

app.get("/api/emails", requireAdminAuth, (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    const emails: EmailRecord[] = JSON.parse(data);
    return res.json({ emails });
  } catch (error) {
    console.error("Error reading from emails file:", error);
    return res.status(500).json({ error: "Ошибка сервера при получении данных" });
  }
});

app.post("/api/emails/clear", requireAdminAuth, (req, res) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
    return res.json({ success: true, message: "Список успешно очищен" });
  } catch (error) {
    console.error("Error clearing emails file:", error);
    return res.status(500).json({ error: "Ошибка сервера при очистке" });
  }
});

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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
