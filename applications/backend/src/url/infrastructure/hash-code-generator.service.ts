import { createHash } from "crypto";
import type { CodeGenerator } from "../domain/code-generator.interface.js";

const CODE_LENGTH = 8;

export class HashCodeGenerator implements CodeGenerator {
  async generate(url: string): Promise<string> {
    const hash = createHash("sha256").update(url).digest("hex");
    return hash.substring(0, CODE_LENGTH);
  }

  async generateWithCollisionCheck(
    url: string,
    exists: (code: string) => Promise<boolean>
  ): Promise<string> {
    // Generate a base code and check if it exists, if it does, add a suffix
    // This is a simple collision handling approach similar to the one used in hash maps implementations
    const baseCode = await this.generate(url);
    let code = baseCode;
    let suffix = 0;

    while (await exists(code)) {
      suffix++;
      code = `${baseCode}-${suffix}`;
    }

    return code;
  }
}
