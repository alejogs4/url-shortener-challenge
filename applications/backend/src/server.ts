import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { HTTP_CODES } from "./utils/http-codes.js";
import { GetUrlByCodeUseCase } from "./url/application/get-url-by-code.use-case.js";
import { GetUrlStatsUseCase } from "./url/application/get-url-stats.use-case.js";
import { ListUrlsUseCase } from "./url/application/list-urls.use-case.js";
import { RecordClickEventUseCase } from "./url/application/record-click-event.use-case.js";
import { ShortenUrlUseCase } from "./url/application/shorten-url.use-case.js";
import { HashCodeGenerator } from "./url/infrastructure/hash-code-generator.service.js";
import { PrismaUrlClickEventRepository } from "./url/infrastructure/prisma-click-event.repository.js";
import { PrismaUrlRepository } from "./url/infrastructure/prisma-url.repository.js";
import { UrlController } from "./url/infrastructure/url.controller.js";
import { createUrlRoutes } from "./url/infrastructure/url.routes.js";

const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize repositories
const urlRepository = new PrismaUrlRepository();
const clickEventRepository = new PrismaUrlClickEventRepository();
const codeGenerator = new HashCodeGenerator();

// Initialize use cases
const shortenUrlUseCase = new ShortenUrlUseCase(urlRepository, codeGenerator);
const getUrlByCodeUseCase = new GetUrlByCodeUseCase(urlRepository);
const recordClickEventUseCase = new RecordClickEventUseCase(
  urlRepository,
  clickEventRepository
);
const getUrlStatsUseCase = new GetUrlStatsUseCase(
  urlRepository,
  clickEventRepository,
);
const listUrlsUseCase = new ListUrlsUseCase(
  urlRepository,
  clickEventRepository,
);

// Initialize controller
const urlController = new UrlController(
  shortenUrlUseCase,
  getUrlByCodeUseCase,
  recordClickEventUseCase,
  getUrlStatsUseCase,
  listUrlsUseCase,
);

// Health check (must be before catch-all routes)
app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/", createUrlRoutes(urlController));

// Error handling middleware
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(HTTP_CODES.INTERNAL_SERVER_ERROR).json({ error: "Internal server error" });
});

// Start server
app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});
