import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure reports directory exists
const REPORTS_DIR = path.join(process.cwd(), "temp_reports");
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR);
}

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

// Simulated Message Queue for Reports
interface ReportTask {
  id: string;
  type: string;
  status: "pending" | "processing" | "completed" | "failed";
  params: any;
  user: {
    id: string;
    email: string;
    ip: string;
  };
  filePath?: string;
  createdAt: number;
  completedAt?: number;
}

const reportQueue: ReportTask[] = [];
const auditLogs: any[] = [];

// Background worker for report generation
setInterval(async () => {
  const pendingTask = reportQueue.find(t => t.status === "pending");
  if (pendingTask) {
    pendingTask.status = "processing";
    console.log(`Processing report: ${pendingTask.id} (${pendingTask.type})`);

    // Simulate heavy task
    setTimeout(() => {
      const fileName = `report_${pendingTask.id}.pdf`;
      const filePath = path.join(REPORTS_DIR, fileName);
      
      // Simulate PDF content with Watermark
      const watermark = `USER: ${pendingTask.user.email} | IP: ${pendingTask.user.ip} | TIME: ${new Date().toLocaleString()}`;
      const content = `REPORT TYPE: ${pendingTask.type}\nPARAMS: ${JSON.stringify(pendingTask.params)}\n\nWATERMARK: ${watermark}\n\n[SIMULATED PDF CONTENT]`;
      
      fs.writeFileSync(filePath, content);
      
      pendingTask.status = "completed";
      pendingTask.filePath = fileName;
      pendingTask.completedAt = Date.now();
      
      // Log audit
      auditLogs.push({
        id: crypto.randomUUID(),
        userId: pendingTask.user.id,
        userEmail: pendingTask.user.email,
        reportType: pendingTask.type,
        params: pendingTask.params,
        ip: pendingTask.user.ip,
        timestamp: Date.now(),
        action: "EXPORT_COMPLETED"
      });
      
      console.log(`Report completed: ${pendingTask.id}`);
    }, 5000); // 5 second delay to simulate heavy task
  }
}, 2000);

// Garbage Collection: Cleanup files older than 24 hours (simulated as 5 mins for testing)
setInterval(() => {
  const now = Date.now();
  const EXPIRATION_MS = 5 * 60 * 1000; // 5 minutes for demo
  
  fs.readdir(REPORTS_DIR, (err, files) => {
    if (err) return;
    files.forEach(file => {
      const filePath = path.join(REPORTS_DIR, file);
      const stats = fs.statSync(filePath);
      if (now - stats.mtimeMs > EXPIRATION_MS) {
        fs.unlinkSync(filePath);
        console.log(`Garbage Collection: Deleted expired report ${file}`);
      }
    });
  });
}, 60000); // Run every minute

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
  app.post("/api/reports/generate", (req, res) => {
    const { type, params, user } = req.body;
    const taskId = crypto.randomUUID();
    
    const newTask: ReportTask = {
      id: taskId,
      type,
      params,
      user: {
        id: user.id,
        email: user.email,
        ip: req.ip || "unknown"
      },
      status: "pending",
      createdAt: Date.now()
    };
    
    reportQueue.push(newTask);
    
    // Log audit for request
    auditLogs.push({
      id: crypto.randomUUID(),
      userId: user.id,
      userEmail: user.email,
      reportType: type,
      params,
      ip: req.ip || "unknown",
      timestamp: Date.now(),
      action: "EXPORT_REQUESTED"
    });

    res.json({ taskId, status: "pending" });
  });

  app.get("/api/reports/status/:id", (req, res) => {
    const task = reportQueue.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  app.get("/api/reports/download/:id", (req, res) => {
    const task = reportQueue.find(t => t.id === req.params.id);
    if (!task || task.status !== "completed" || !task.filePath) {
      return res.status(404).json({ error: "Report not ready or not found" });
    }
    
    const filePath = path.join(REPORTS_DIR, task.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File expired or deleted" });
    }

    res.download(filePath, `Bao_cao_${task.type}_${task.id}.pdf`);
  });

  app.get("/api/reports/audit-logs", (req, res) => {
    res.json(auditLogs);
  });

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
