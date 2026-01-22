import { prisma } from "../../prisma.js";
import type { UrlClickEvent } from "../domain/url-click-event.entity.js";
import type { UrlClickEventRepository } from "../domain/url-click-event.repository.js";

export class PrismaUrlClickEventRepository implements UrlClickEventRepository {
  async create(
    event: Omit<UrlClickEvent, "id" | "clickedAt">
  ): Promise<UrlClickEvent> {
    const created = await prisma.urlClickEvent.create({
      data: { shortCode: event.shortCode },
    });

    return {
      id: created.id,
      shortCode: created.shortCode,
      clickedAt: created.clickedAt,
    };
  }

  async countByShortCode(shortCode: string): Promise<number> {
    return prisma.urlClickEvent.count({
      where: { shortCode },
    });
  }

  async countByShortCodes(shortCodes: string[]): Promise<Record<string, number>> {
    const counts = await prisma.urlClickEvent.groupBy({
      by: ["shortCode"],
      where: {
        shortCode: {
          in: shortCodes,
        },
      },
      _count: {
        id: true,
      },
    });

    const result: Record<string, number> = {};
    for (const count of counts) {
      result[count.shortCode] = count._count.id;
    }

    // Ensure all shortCodes have a count (even if 0)
    for (const shortCode of shortCodes) {
      if (!(shortCode in result)) {
        result[shortCode] = 0;
      }
    }

    return result;
  }
}
