import type { UrlClickEventRepository } from "../domain/url-click-event.repository.js";
import type { UrlRepository } from "../domain/url.repository.js";

export interface ListUrlsInput {
  page: number;
  limit: number;
}

export interface ListUrlsOutput {
  urls: Array<{
    url: string;
    shortenedURL: string;
    stats: {
      clickCount: number;
    };
  }>;
  total: number;
  page: number;
  limit: number;
}

export class ListUrlsUseCase {
  constructor(
    private readonly urlRepository: UrlRepository,
    private readonly clickEventRepository: UrlClickEventRepository,
  ) {}

  async execute(input: ListUrlsInput): Promise<ListUrlsOutput> {
    const { urls, total } = await this.urlRepository.findAll(
      input.page,
      input.limit
    );

    const shortCodes = urls.map((url) => url.shortCode);
    const clickCounts = await this.clickEventRepository.countByShortCodes(
      shortCodes
    );

    return {
      urls: urls.map((url) => ({
        url: url.originalUrl,
        shortenedURL: url.shortCode,
        stats: {
          clickCount: clickCounts[url.shortCode] || 0,
        },
      })),
      total,
      page: input.page,
      limit: input.limit,
    };
  }
}
