/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// ScriptManager setup
import './src/setup';

AppRegistry.registerComponent(appName, () => App);
