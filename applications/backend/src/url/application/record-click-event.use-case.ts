import type { UrlClickEventRepository } from "../domain/url-click-event.repository.js";
import type { UrlRepository } from "../domain/url.repository.js";

export interface RecordClickEventInput {
  shortCode: string;
}

export class RecordClickEventUseCase {
  constructor(
    private readonly urlRepository: UrlRepository,
    private readonly clickEventRepository: UrlClickEventRepository
  ) {}

  async execute(input: RecordClickEventInput): Promise<void> {
    const url = await this.urlRepository.findByShortCode(input.shortCode);
    if (!url) throw new Error("URL not found");

    // Fire and forget - don't wait for it, append-only architecture
    await this.clickEventRepository.create({ shortCode: input.shortCode });
  }
}
