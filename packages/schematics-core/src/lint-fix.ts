import { noop, type Rule } from '@angular-devkit/schematics';

/** @deprecated Angular removed TSLint. Run the consumer's lint command after generation. */
export function applyLintFix(_path = '/'): Rule {
  return noop();
}
