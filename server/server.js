import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import { connectDB, disconnectDB } from "./src/config/db.js";
import { startHoldCleanupWorker, stopHoldCleanupWorker } from "./src/jobs/holdCleanupJob.js";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // 1. Initialize MongoDB connection
    await connectDB();

    // 2. Start background inventory hold cleanup worker
    startHoldCleanupWorker();

    // 3. Start Express HTTP Server
    const server = app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`HOTEL MAHAMRITYUNJAY REST API SERVER`);
      console.log(`Listening on: http://localhost:${PORT}`);
      console.log(`Environment:  ${process.env.NODE_ENV || "development"}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`=======================================================`);
    });

    // 4. Graceful Shutdown
    const gracefulExit = async () => {
      console.log("\n[Server] Shutting down gracefully...");
      stopHoldCleanupWorker();
      server.close(async () => {
        await disconnectDB();
        console.log("[Server] Closed HTTP and Database connections.");
        process.exit(0);
      });
    };

    process.on("SIGINT", gracefulExit);
    process.on("SIGTERM", gracefulExit);
  } catch (err) {
    console.error("[Server] Fatal startup error:", err);
    process.exit(1);
  }
}

bootstrap();
