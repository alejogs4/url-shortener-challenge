import { Router } from "express";
import type { UrlController } from "./url.controller.js";

export function createUrlRoutes(controller: UrlController): Router {
  const router = Router();

  router.post("/shorten", (req, res) => controller.shorten(req, res));
  router.get("/stats/:code", (req, res) => controller.getStats(req, res));
  router.get("/url", (req, res) => controller.listUrls(req, res));
  router.get("/:code", (req, res) => controller.redirect(req, res));

  return router;
}
