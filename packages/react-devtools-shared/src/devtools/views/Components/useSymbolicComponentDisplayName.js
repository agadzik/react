/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 */

import {useContext, useEffect, useState} from 'react';

import type {ReactFunctionLocation} from 'shared/ReactTypes';
import {getCachedSymbolicComponentDisplayName} from 'react-devtools-shared/src/inferDisplayNameFromSourceMap';
import FetchFileWithCachingContext from './FetchFileWithCachingContext';
import {SettingsContext} from '../Settings/SettingsContext';

/**
 * Resolves a source-mapped display name for a component, returning null when
 * the feature is disabled or no better name is found.
 */
export default function useSymbolicComponentDisplayName(
  source: null | ReactFunctionLocation,
  backendDisplayName: string | null,
): string | null {
  const fetchFileWithCaching = useContext(FetchFileWithCachingContext);
  const {showSourceMappedComponentNames} = useContext(SettingsContext);

  const [symbolicName, setSymbolicName] = useState<string | null>(null);

  useEffect(() => {
    if (
      !showSourceMappedComponentNames ||
      fetchFileWithCaching == null ||
      source == null
    ) {
      setSymbolicName(null);
      return;
    }

    let cancelled = false;
    getCachedSymbolicComponentDisplayName(
      fetchFileWithCaching,
      source,
      backendDisplayName,
    ).then(name => {
      if (!cancelled) {
        setSymbolicName(name);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    backendDisplayName,
    fetchFileWithCaching,
    source,
    showSourceMappedComponentNames,
  ]);

  return symbolicName;
}
