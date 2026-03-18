require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 3001;

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(morgan("combined"));

// Global rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "api-gateway",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Service proxy configuration
const services = {
  auth: process.env.AUTH_SERVICE_URL || "http://localhost:3002",
  resumes: process.env.RESUME_SERVICE_URL || "http://localhost:3003",
  interviews: process.env.INTERVIEW_SERVICE_URL || "http://localhost:3004",
  evaluations: process.env.EVALUATION_SERVICE_URL || "http://localhost:3005",
  scheduling: process.env.SCHEDULING_SERVICE_URL || "http://localhost:3006",
  notifications:
    process.env.NOTIFICATION_SERVICE_URL || "http://localhost:3007",
};

// Proxy options factory
const createProxy = (target, pathRewrite) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    onError: (err, req, res) => {
      console.error(`Proxy error for ${target}:`, err.message);
      res.status(502).json({ error: "Service unavailable", service: target });
    },
    onProxyReq: (proxyReq, req) => {
      // Forward content-type for POST/PUT requests
      if (req.body && (req.method === "POST" || req.method === "PUT")) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },
  });
};

// Route proxies
app.use("/api/auth", createProxy(services.auth, { "^/api/auth": "/api/auth" }));
app.use(
  "/api/resumes",
  createProxy(services.resumes, { "^/api/resumes": "/api/resumes" }),
);
app.use(
  "/api/interviews",
  createProxy(services.interviews, { "^/api/interviews": "/api/interviews" }),
);
app.use(
  "/api/evaluations",
  createProxy(services.evaluations, {
    "^/api/evaluations": "/api/evaluations",
  }),
);
app.use(
  "/api/scheduling",
  createProxy(services.scheduling, { "^/api/scheduling": "/api/scheduling" }),
);
app.use(
  "/api/notifications",
  createProxy(services.notifications, {
    "^/api/notifications": "/api/notifications",
  }),
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Gateway error:", err);
  res.status(500).json({ error: "Internal gateway error" });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log("📡 Service routes:");
  Object.entries(services).forEach(([name, url]) => {
    console.log(`   /api/${name} → ${url}`);
  });
});

module.exports = app;
