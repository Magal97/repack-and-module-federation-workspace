import { Appearance, SafeAreaView } from 'react-native';

import { RemoteContainer } from './src/RemoteContainer';
import React from 'react';
import { Federated } from '@callstack/repack/client';

Appearance.setColorScheme('light');

const MicroFrontApp = React.lazy(() => Federated.importModule('MicroFrontApp', 'App.tsx'));


const App = () => {
  return (
    <SafeAreaView>
      <RemoteContainer />
      <MicroFrontApp />
    </SafeAreaView>
  );
};

export default App;
