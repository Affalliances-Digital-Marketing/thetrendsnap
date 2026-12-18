// dotenv must run before anything that reads process.env at require time
// (Cloudinary is configured the moment its module is loaded).
require("dotenv").config();

// Without these the API cannot serve anything useful: fail loudly at boot
// rather than on the first login. Every other key (mail, news, AI) is optional.
const missing = ["MONGO_URI", "JWT_SECRET"].filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`❌ Missing required environment variable(s): ${missing.join(", ")}`);
  process.exit(1);
}

const app = require("./app");
const connectDB = require("./config/db");

const dailyAutoUpdateJob = require("./jobs/dailyAutoUpdate.job");
const publishScheduledJob = require("./jobs/publishScheduled.job");

const PORT = process.env.PORT || 9000;
// Loopback by default: nginx on the same machine is the only thing that should
// reach the API. Set HOST to bind elsewhere.
const HOST = process.env.HOST || "127.0.0.1";

// Listen first, connect second. Waiting on the database to bind the port
// meant that a cluster which was slow or unreachable left nothing answering at
// all — no health check, no error, just a proxy timing out. The API now always
// answers; routes that need the database return 503 until it is back.
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on ${HOST}:${PORT} (NODE_ENV=${process.env.NODE_ENV || "unset"})`);
});

connectDB().then(() => {
  // Cron jobs write to the database, so they wait for the first connection.
  dailyAutoUpdateJob();
  publishScheduledJob();
});
