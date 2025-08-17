import { ScriptManager } from '@callstack/repack/client';
import React, { useState } from 'react';
import { Button, SafeAreaView, Text } from 'react-native';

const RemoteChunkId = 'remote';
const Remote = React.lazy(
  () => import(/* webpackChunkName: "remote" */ './Remote'),
);

export const RemoteContainer = () => {
  const [isPrefetched, setIsPrefetched] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <SafeAreaView>
      {isLoaded ? (
        <React.Suspense fallback={<Text>Loading...</Text>}>
          <Remote />
        </React.Suspense>
      ) : (
        <>
          <Button
            title={isPrefetched ? 'Prefetched' : 'Prefetch chunk'}
            disabled={isPrefetched}
            onPress={async () => {
              await ScriptManager.shared.prefetchScript(RemoteChunkId);
              setIsPrefetched(true);
            }}
          />

          <Button title="Load chunk" onPress={() => setIsLoaded(true)} />
        </>
      )}
      <Button
        title={'Invalidate'}
        onPress={async () => {
          await ScriptManager.shared.invalidateScripts([RemoteChunkId]);
          if (isLoaded) {
            setIsLoaded(false);
          } else {
            setIsPrefetched(false);
          }
        }}
      />
    </SafeAreaView>
  );
};
