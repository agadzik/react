/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 */

import type {ReactFunctionLocation} from 'shared/ReactTypes';
import type {FetchFileWithCaching} from 'react-devtools-shared/src/devtools/views/Components/FetchFileWithCachingContext';

import {symbolicateSourceWithCache} from 'react-devtools-shared/src/symbolicateSource';

const symbolicDisplayNameCache: Map<string, Promise<string | null>> = new Map();

export function shouldPreferSymbolicDisplayName(
  backendDisplayName: string | null,
  symbolicName: string,
): boolean {
  if (symbolicName === '') {
    return false;
  }
  const backend = backendDisplayName ?? '';
  if (backend === '' || backend === 'Anonymous') {
    return true;
  }
  return isProbablyMinifiedComponentName(backend);
}

function isProbablyMinifiedComponentName(name: string): boolean {
  if (name.length > 4) {
    return false;
  }
  return /^[a-zA-Z_$][\w$]*$/.test(name) && !/[A-Z]/.test(name);
}

/**
 * Resolves a display label from source maps for a runtime bundle location, or null to keep the backend name.
 */
export function getCachedSymbolicComponentDisplayName(
  fetchFileWithCaching: FetchFileWithCaching,
  runtimeSource: ReactFunctionLocation,
  backendDisplayName: string | null,
): Promise<string | null> {
  const [, url, line, column] = runtimeSource;
  const key = `${url}\0${line}\0${column}\0${backendDisplayName ?? ''}`;
  const cached = symbolicDisplayNameCache.get(key);
  if (cached != null) {
    return cached;
  }

  const promise = symbolicateSourceWithCache(
    fetchFileWithCaching,
    url,
    line,
    column,
  ).then(symbolicated => {
    if (symbolicated == null || symbolicated.ignored) {
      return null;
    }
    const candidate = symbolicated.location[0];
    if (candidate == null || candidate === '') {
      return null;
    }
    if (!shouldPreferSymbolicDisplayName(backendDisplayName, candidate)) {
      return null;
    }
    return candidate;
  });
  symbolicDisplayNameCache.set(key, promise);
  return promise;
}
