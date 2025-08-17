import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Repack from '@callstack/repack';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Rspack configuration enhanced with Re.Pack defaults for React Native.
 *
 * Learn about Rspack configuration: https://rspack.dev/config/
 * Learn about Re.Pack configuration: https://re-pack.dev/docs/guides/configuration
 */

export default function () {
  const platform = 'ios'
  return {
    context: __dirname,
    entry: './index.js',
    resolve: {
      ...Repack.getResolveOptions(),
    },
    module: {
      rules: [
        ...Repack.getJsTransformRules(),
        ...Repack.getAssetTransformRules(),
      ],
    },
    plugins: [
      new Repack.RepackPlugin({platform}),
      new Repack.plugins.ModuleFederationPluginV2({
         name: 'MicroFrontApp',
        filename: 'MicroFrontApp.container.js.bundle',
        exposes: {
          './MicroFrontApp': './App.tsx',
        },
        shared: {
          react: { 
            singleton: true, 
            version: '18.3.1', 
            eager: true 
          },
          'react-native': { 
            singleton: true, 
            version: '0.76.5', 
            eager: true 
          },
        },
      }),
    ],
    output: {
      path: path.resolve(__dirname, 'build/generated', platform),
      filename: 'index.bundle',
      chunkFilename: '[name].chunk.bundle',
    },
  };
}
