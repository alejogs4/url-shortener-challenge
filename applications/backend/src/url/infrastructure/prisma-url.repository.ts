import { prisma } from "../../prisma.js";
import type { Url } from "../domain/url.entity.js";
import type { UrlRepository } from "../domain/url.repository.js";

export class PrismaUrlRepository implements UrlRepository {
  async findByShortCode(shortCode: string): Promise<Url | null> {
    const url = await prisma.url.findUnique({
      where: { shortCode },
    });

    if (!url) {
      return null;
    }

    return {
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      createdAt: url.createdAt,
    };
  }

  async findByOriginalUrl(originalUrl: string): Promise<Url | null> {
    const url = await prisma.url.findUnique({
      where: { originalUrl },
    });

    if (!url) {
      return null;
    }

    return {
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      createdAt: url.createdAt,
    };
  }

  async create(url: Url): Promise<Url> {
    const created = await prisma.url.create({
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        createdAt: url.createdAt,
      },
    });

    return {
      shortCode: created.shortCode,
      originalUrl: created.originalUrl,
      createdAt: created.createdAt,
    };
  }

  async exists(shortCode: string): Promise<boolean> {
    const url = await prisma.url.findUnique({
      where: { shortCode },
    });
    return !!url;
  }

  async findAll(page: number, limit: number): Promise<{ urls: Url[]; total: number }> {
    const skip = (page - 1) * limit;

    const [urls, total] = await Promise.all([
      prisma.url.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.url.count(),
    ]);

    return {
      urls,
      total,
    };
  }
}
