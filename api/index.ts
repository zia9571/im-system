import express, { type Request, Response, NextFunction } from "express";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.use(
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: false }));

let initialized = false;
let initPromise: Promise<void> | null = null;
let initError: Error | null = null;

async function init() {
  if (initialized) return;
  if (initError) throw initError;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const { registerRoutes } = await import("../server/routes");
      await registerRoutes(httpServer, app);

      app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
        const status = err.status || err.statusCode || 500;
        const message = err.message || "Internal Server Error";
        console.error("Internal Server Error:", err);
        if (res.headersSent) return next(err);
        return res.status(status).json({ message });
      });

      initialized = true;
    } catch (err: any) {
      initError = err;
      console.error("Failed to initialize server:", err);
      throw err;
    }
  })();

  return initPromise;
}

export default async function handler(req: any, res: any) {
  try {
    await init();
    return app(req, res);
  } catch (err: any) {
    console.error("Handler error:", err);
    res.status(500).json({
      message: "Server initialization failed: " + (err.message || "Unknown error"),
    });
  }
}
