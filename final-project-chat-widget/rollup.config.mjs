import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import nodeResolve from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';
import { config } from 'dotenv';
import tsConfigPaths from 'rollup-plugin-tsconfig-paths';
import postcss from 'rollup-plugin-postcss';
import nodePolyfills from 'rollup-plugin-polyfill-node';

// ======== ENV ========
const env = process.env.NODE_ENV || 'development';
const production = env === 'production';
const envFile = production ? './.env.production' : './.env.development';

const ENV_VARIABLES = config({ path: envFile }).parsed || {};
const fileName = ENV_VARIABLES.WIDGET_NAME || 'widget';

console.log(`Building widget for ${env} environment...`);

// ======== Rollup Config ========
export default {
  input: './src/widget/index.tsx',
  output: {
    file: `dist/${fileName}.js`,
    format: 'iife',
    sourcemap: false,
    inlineDynamicImports: true,
    globals: {
      react: 'React',
      'react-dom/client': 'ReactDOM',
      'react/jsx-runtime': 'jsxRuntime',
    },
  },
  plugins: [
    tsConfigPaths({ tsConfigPath: './tsconfig.json' }),

    // Replace process.env.* bằng string literal
    replace({
      preventAssignment: true,
      values: {
        'process.env.VITE_WIDGET_CSS_URL': JSON.stringify(
          ENV_VARIABLES.VITE_WIDGET_CSS_URL || './widget.css',
        ),
        'process.env.VITE_SERVER_URL': JSON.stringify(
          ENV_VARIABLES.VITE_SERVER_URL || '',
        ),
        'process.env.VITE_SERVER_SOCKET_URL': JSON.stringify(
          ENV_VARIABLES.VITE_SERVER_SOCKET_URL || '',
        ),
        'process.env.WIDGET_NAME': JSON.stringify(
          ENV_VARIABLES.WIDGET_NAME || 'widget',
        ),
      },
    }),

    typescript({ tsconfig: './tsconfig.json' }),
    nodeResolve({
      extensions: ['.tsx', '.ts', '.js', '.jsx', '.mjs'],
      browser: true,
      dedupe: ['react', 'react-dom'],
    }),
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.mjs'],
      presets: [
        '@babel/preset-typescript',
        [
          '@babel/preset-react',
          { runtime: 'automatic', targets: '>0.1%, not dead, not op_mini all' },
        ],
      ],
    }),
    postcss({
      extensions: ['.css'],
      minimize: production,
      extract: `${fileName}.css`,
      inject: { insertAt: 'top' },
    }),
    commonjs(),
    nodePolyfills({ exclude: ['crypto'] }),

    production &&
      terser({
        ecma: 2020,
        mangle: { toplevel: true },
        compress: {
          module: true,
          toplevel: true,
          unsafe_arrows: true,
          drop_console: false,
          drop_debugger: true,
        },
        output: { quote_style: 1 },
      }),
  ],
};
