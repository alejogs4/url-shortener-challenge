import type { Url } from "./url.entity.js";

export interface UrlRepository {
  findByShortCode(shortCode: string): Promise<Url | null>;
  findByOriginalUrl(originalUrl: string): Promise<Url | null>;
  create(url: Url): Promise<Url>;
  exists(shortCode: string): Promise<boolean>;
  findAll(page: number, limit: number): Promise<{ urls: Url[]; total: number }>;
}
