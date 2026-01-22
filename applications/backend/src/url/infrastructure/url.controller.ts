import type { Request, Response } from "express";
import { HTTP_CODES } from "../../utils/http-codes.js";
import { GetUrlByCodeUseCase } from "../application/get-url-by-code.use-case.js";
import { GetUrlStatsUseCase } from "../application/get-url-stats.use-case.js";
import { ListUrlsUseCase } from "../application/list-urls.use-case.js";
import { RecordClickEventUseCase } from "../application/record-click-event.use-case.js";
import { ShortenUrlUseCase } from "../application/shorten-url.use-case.js";

export class UrlController {
  constructor(
    private readonly shortenUrlUseCase: ShortenUrlUseCase,
    private readonly getUrlByCodeUseCase: GetUrlByCodeUseCase,
    private readonly recordClickEventUseCase: RecordClickEventUseCase,
    private readonly getUrlStatsUseCase: GetUrlStatsUseCase,
    private readonly listUrlsUseCase: ListUrlsUseCase,
  ) {}

  async shorten(req: Request, res: Response): Promise<void> {
    try {
      const { url } = req.body;

      if (!url || typeof url !== "string") {
        res.status(HTTP_CODES.BAD_REQUEST).json({ error: "URL is required" });
        return;
      }

      const result = await this.shortenUrlUseCase.execute({ originalUrl: url });

      res.json({ shortCode: result.shortCode });
    } catch (error) {
      if (error instanceof Error && error.message === "Invalid URL format") {
        res.status(HTTP_CODES.BAD_REQUEST).json({ error: error.message });
        return;
      }

      console.error("Error shortening URL:", error);
      res.status(HTTP_CODES.INTERNAL_SERVER_ERROR).json({ error: "Internal server error" });
    }
  }

  async redirect(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;
      if (!code || typeof code !== "string") {
        res.status(HTTP_CODES.BAD_REQUEST).json({ error: "Code is required" });
        return;
      }

      const result = await this.getUrlByCodeUseCase.execute({ shortCode: code });

      // Record click event (fire and forget - don't wait for it)
      this.recordClickEventUseCase
        .execute({ shortCode: code })
        .catch((err) => {
          console.error("Error recording click event:", err);
        });

      res.redirect(HTTP_CODES.FOUND, result.originalUrl);
    } catch (error) {
      if (error instanceof Error && error.message === "URL not found") {
        res.status(HTTP_CODES.NOT_FOUND).json({ error: "URL not found" });
        return;
      }

      console.error("Error redirecting:", error);
      res.status(HTTP_CODES.INTERNAL_SERVER_ERROR).json({ error: "Internal server error" });
    }
  }

  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;
      if (!code || typeof code !== "string") {
        res.status(HTTP_CODES.BAD_REQUEST).json({ error: "Code is required" });
        return;
      }

      const result = await this.getUrlStatsUseCase.execute({ shortCode: code });

      res.json(result);
    } catch (error) {
      if (error instanceof Error && error.message === "URL not found") {
        res.status(HTTP_CODES.NOT_FOUND).json({ error: "URL not found" });
        return;
      }

      console.error("Error getting stats:", error);
      res.status(HTTP_CODES.INTERNAL_SERVER_ERROR).json({ error: "Internal server error" });
    }
  }

  async listUrls(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;

      if (page < 1 || limit < 1 || limit > 100) {
        res.status(HTTP_CODES.BAD_REQUEST).json({
          error: "Invalid pagination parameters",
        });
        return;
      }

      const result = await this.listUrlsUseCase.execute({ page, limit });

      res.json(result);
    } catch (error) {
      console.error("Error listing URLs:", error);
      res.status(HTTP_CODES.INTERNAL_SERVER_ERROR).json({ error: "Internal server error" });
    }
  }
}
