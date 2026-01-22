import type { UrlClickEvent } from "./url-click-event.entity.js";

export interface UrlClickEventRepository {
  create(event: Omit<UrlClickEvent, "id" | "clickedAt">): Promise<UrlClickEvent>;
  countByShortCode(shortCode: string): Promise<number>;
  countByShortCodes(shortCodes: string[]): Promise<Record<string, number>>;
}
