import type { UrlRepository } from "../domain/url.repository.js";

export interface GetUrlByCodeInput {
  shortCode: string;
}

export interface GetUrlByCodeOutput {
  originalUrl: string;
}

export class GetUrlByCodeUseCase {
  constructor(private readonly urlRepository: UrlRepository) {}

  async execute(input: GetUrlByCodeInput): Promise<GetUrlByCodeOutput> {
    const url = await this.urlRepository.findByShortCode(input.shortCode);
    if (!url) throw new Error("URL not found");
  
    return { originalUrl: url.originalUrl };
  }
}
