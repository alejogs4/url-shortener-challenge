import type { UrlClickEventRepository } from "../domain/url-click-event.repository.js";
import type { UrlRepository } from "../domain/url.repository.js";

export interface GetUrlStatsInput {
  shortCode: string;
}

export interface GetUrlStatsOutput {
  url: string;
  shortenedURL: string;
  stats: {
    clickCount: number;
  };
}

export class GetUrlStatsUseCase {
  constructor(
    private readonly urlRepository: UrlRepository,
    private readonly clickEventRepository: UrlClickEventRepository,
  ) {}

  async execute(input: GetUrlStatsInput): Promise<GetUrlStatsOutput> {
    const url = await this.urlRepository.findByShortCode(input.shortCode);
    if (!url) throw new Error("URL not found");

    const clickCount = await this.clickEventRepository.countByShortCode(
      input.shortCode
    );

    return {
      url: url.originalUrl,
      shortenedURL: url.shortCode,
      stats: {
        clickCount,
      },
    };
  }
}
