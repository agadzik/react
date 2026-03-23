/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 */

import * as React from 'react';
import {useContext} from 'react';

import {StoreContext} from '../context';
import IndexableDisplayName from './IndexableDisplayName';

type Props = {
  backendDisplayName: string | null,
  elementID: number,
};

export default function TreeElementDisplayName({
  backendDisplayName,
  elementID,
}: Props): React.Node {
  const store = useContext(StoreContext);

  // Parent Element component already subscribes to store 'mutated' events,
  // so this component re-renders when the symbolic name cache is updated.
  const symbolicName = store.getSymbolicName(elementID);
  const displayName =
    symbolicName != null && symbolicName !== ''
      ? symbolicName
      : backendDisplayName;

  return <IndexableDisplayName displayName={displayName} id={elementID} />;
}
