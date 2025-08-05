import path from 'path';
import { defineConfig, type UserConfigExport } from '@tarojs/cli';
import devConfig from './dev';
import prodConfig from './prod';
import updateConfig from '../update.json';
import { version } from '../package.json';

// https://taro-docs.jd.com/docs/next/config#defineconfig-辅助函数
export default defineConfig<'vite'>(async (merge, { command, mode }) => {
  let env = process.env.SEEK_FISH_ENV || '';
  if (!env) {
    if (command === 'build' && mode === 'production') {
      env = 'prod';
    }
  }
  // || mode === 'production';

  const baseConfig: UserConfigExport<'vite'> = {
    projectName: 'SeekFishTaro',
    date: '2024-7-9',
    designWidth: 375,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2,
    },
    sourceRoot: 'src',
    outputRoot: 'dist',
    alias: {
      '@/utils': path.resolve(__dirname, '..', 'src/utils'),
      '@/pages': path.resolve(__dirname, '..', 'src/pages'),
      '@/store': path.resolve(__dirname, '..', 'src/store'),
      '@/libs': path.resolve(__dirname, '..', 'src/libs'),
      '@/components': path.resolve(__dirname, '..', 'src/components'),
      '@/assets': path.resolve(__dirname, '..', 'src/assets'),
      '@/hooks': path.resolve(__dirname, '..', 'src/hooks'),
      '@/layouts': path.resolve(__dirname, '..', 'src/layouts'),
      '@/types': path.resolve(__dirname, '..', 'src/types'),
      '@/style': path.resolve(__dirname, '..', 'src/style'),
      '@/constants': path.resolve(__dirname, '..', 'src/constants'),
    },
    plugins: [],
    defineConstants: {
      'process.env.SEEK_FISH_ENV': JSON.stringify(env),
      'process.env.SEEK_FISH_VERSION': JSON.stringify(version),
    },
    copy: {
      patterns: [],
      options: {},
    },
    framework: 'react',
    compiler: 'vite',
    mini: {
      postcss: {
        pxtransform: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: 'module', // 转换模式，取值为 global/module
            generateScopedName: '[name]__[local]___[hash:base64:5]',
          },
        },
      },
    },
    h5: {
      publicPath: '/',
      staticDirectory: 'static',

      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: 'css/[name].[hash].css',
        chunkFilename: 'css/[name].[chunkhash].css',
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: 'module', // 转换模式，取值为 global/module
            generateScopedName: '[name]__[local]___[hash:base64:5]',
          },
        },
      },
    },
    rn: {
      appName: 'SeekFishTaro',
      postcss: {
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
        },
      },
      output: {
        iosSourceMapUrl: '', // sourcemap 文件url
        iosSourcemapOutput: '../seek-fish-app/ios/main.map', // sourcemap 文件输出路径
        iosSourcemapSourcesRoot: '', // 将 sourcemap 资源路径转为相对路径时的根目录
        androidSourceMapUrl: '',
        // androidSourcemapOutput: '../seek-fish-app/android/app/src/main/assets/index.android.map',
        androidSourcemapOutput: '',
        androidSourcemapSourcesRoot: '',
        ios: '../seek-fish-app/ios/main.jsbundle',
        iosAssetsDest: '../seek-fish-app/ios',
        android: '../seek-fish-app/android/app/src/main/assets/index.android.bundle',
        androidAssetsDest: '../seek-fish-app/android/app/src/main/res',
      },
    },
  };
  if (process.env.NODE_ENV === 'development') {
    // 本地开发构建配置（不混淆压缩）
    return merge({}, baseConfig, devConfig);
  }
  // 生产构建配置（默认开启压缩混淆等）
  return merge({}, baseConfig, prodConfig);
});
