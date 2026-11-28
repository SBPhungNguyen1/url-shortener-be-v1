import { randomBytes } from 'node:crypto';

const CHARACTERS =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const CODE_LENGTH = 7;

export function generateShortCode(): string {
  let code = '';

  while (code.length < CODE_LENGTH) {
    const bytes = randomBytes(CODE_LENGTH);

    for (const byte of bytes) {
      // avoid mod bias
      if (byte >= 248) continue;

      code += CHARACTERS[byte % 62];

      if (code.length === CODE_LENGTH) break;
    }
  }

  return code;
}
