import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Encryption settings
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "0123456789abcdef0123456789abcdef"; // 32 chars
const IV_LENGTH = 16;

if (ENCRYPTION_KEY.length !== 32) {
  console.error(`CRITICAL: ENCRYPTION_KEY must be exactly 32 characters. Current length: ${ENCRYPTION_KEY.length}`);
}

function encrypt(text: string) {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv("aes-256-cbc", Buffer.from(ENCRYPTION_KEY), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString("hex") + ":" + encrypted.toString("hex");
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Lỗi mã hóa dữ liệu nhạy cảm");
  }
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  app.use(express.json());

  // Real-time Socket.io logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    
    socket.on("new_ticket", (ticket) => {
      console.log("New ticket received:", ticket.id);
      // Broadcast to all connected clients (especially BQL)
      io.emit("ticket_created", ticket);
    });

    socket.on("new_message", (data) => {
      console.log("New message in ticket:", data.ticketId);
      io.emit("message_received", data);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // API routes
  app.post("/api/config/save", (req, res) => {
    try {
      const { config } = req.body;
      
      if (!config) {
        return res.status(400).json({ status: "error", message: "Thiếu dữ liệu cấu hình" });
      }
      
      // Encrypt sensitive fields
      const encryptedConfig = JSON.parse(JSON.stringify(config)); // Deep clone
      
      if (encryptedConfig.emailConfig?.password) {
        encryptedConfig.emailConfig.password = encrypt(encryptedConfig.emailConfig.password);
      }
      
      if (encryptedConfig.smsConfig?.apiKey) {
        encryptedConfig.smsConfig.apiKey = encrypt(encryptedConfig.smsConfig.apiKey);
      }

      console.log("Saving encrypted config to database (simulated):", encryptedConfig);
      
      res.json({ 
        status: "ok", 
        message: "Cấu hình đã được lưu và mã hóa thành công",
      });
    } catch (error) {
      console.error("Error in /api/config/save:", error);
      res.status(500).json({ 
        status: "error", 
        message: error instanceof Error ? error.message : "Lỗi server khi lưu cấu hình" 
      });
    }
  });

  // Vite middleware for development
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

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
