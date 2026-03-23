/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 */

const COMPONENT_NAME_PATTERNS: Array<RegExp> = [
  /^\s*export\s+default\s+function\s+([A-Za-z_$][\w$]*)\b/,
  /^\s*function\s+([A-Za-z_$][\w$]*)\s*\(/,
  /^\s*export\s+function\s+([A-Za-z_$][\w$]*)\s*\(/,
  /^\s*class\s+([A-Za-z_$][\w$]*)\b/,
  /^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:React\.)?(?:forwardRef|memo)\s*\(/,
  /^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*\(/,
];

/**
 * Best-effort component identifier from original source text near a mapped line.
 * Conservative: only returns names that look like user components or local bindings.
 */
export function inferComponentNameFromSourceContent(
  sourceContent: string,
  lineOneBased: number,
): string | null {
  if (!sourceContent) {
    return null;
  }
  const lines = sourceContent.split(/\r\n?|\n/);
  const start = Math.max(0, lineOneBased - 1);
  for (let L = start; L >= Math.max(0, start - 10); L--) {
    const line = lines[L];
    if (line == null) {
      continue;
    }
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('//')) {
      continue;
    }

    for (let p = 0; p < COMPONENT_NAME_PATTERNS.length; p++) {
      const m = trimmed.match(COMPONENT_NAME_PATTERNS[p]);
      if (m != null && m[1] != null && !isReservedWord(m[1])) {
        return m[1];
      }
    }
  }
  return null;
}

function isReservedWord(s: string): boolean {
  switch (s) {
    case 'default':
    case 'null':
    case 'undefined':
    case 'true':
    case 'false':
    case 'function':
    case 'class':
    case 'const':
    case 'let':
    case 'var':
      return true;
    default:
      return false;
  }
}
