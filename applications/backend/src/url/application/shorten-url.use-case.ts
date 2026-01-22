import type { CodeGenerator } from "../domain/code-generator.interface.js";
import type { UrlRepository } from "../domain/url.repository.js";

export interface ShortenUrlInput {
  originalUrl: string;
}

export interface ShortenUrlOutput {
  shortCode: string;
  originalUrl: string;
}

export class ShortenUrlUseCase {
  constructor(
    private readonly urlRepository: UrlRepository,
    private readonly codeGenerator: CodeGenerator
  ) {}

  async execute(input: ShortenUrlInput): Promise<ShortenUrlOutput> {
    // Basic validation of the URL
    try {
      new URL(input.originalUrl);
    } catch {
      throw new Error("Invalid URL format");
    }

    const existing = await this.urlRepository.findByOriginalUrl(input.originalUrl);
    if (existing) {
      return {
        shortCode: existing.shortCode,
        originalUrl: existing.originalUrl,
      };
    }

    const shortCode = await this.codeGenerator.generateWithCollisionCheck(
      input.originalUrl,
      (code) => this.urlRepository.exists(code)
    );

    const url = await this.urlRepository.create({
      shortCode,
      originalUrl: input.originalUrl,
      createdAt: new Date(),
    });

    return {
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
    };
  }
}
