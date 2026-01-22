export interface CodeGenerator {
  generate(url: string): Promise<string>;
  generateWithCollisionCheck(
    url: string,
    exists: (code: string) => Promise<boolean>
  ): Promise<string>;
}
