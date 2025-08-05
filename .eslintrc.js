module.exports = {
  env: {
    jest: true,
  },
  extends: ['taro/react', 'prettier', 'plugin:prettier/recommended'],
  parser: '@typescript-eslint/parser',
  plugins: ['react', 'jsx-a11y', 'prettier', '@typescript-eslint'],
  rules: {
    'no-unused-vars': 'off',
    'jsx-quotes': ['error', 'prefer-double'],
    quotes: [1, 'single'],
    'class-methods-use-this': 'off',
    'no-unused-expressions': 'off',
    'linebreak-style': ['error', 'unix'],
    'no-plusplus': [
      'error',
      {
        allowForLoopAfterthoughts: true,
      },
    ],
    'no-use-before-define': [
      'off',
      {
        functions: false,
      },
    ],
    indent: 'off',
    semi: [
      'error',
      'always',
      {
        omitLastInOneLineBlock: true,
      },
    ],
    camelcase: 0,
    'no-irregular-whitespace': 0,
    'eol-last': 0,
    'no-const-assign': 2,
    'import/no-commonjs': 'off',
    // react rules
    'react/jsx-ses-react': 'off',
    'react/react-in-jsx-scope': 'off',
    'react/jsx-indent': 'off',
    'react/jsx-indent-props': 'off',
    'react/static-property-placement': 'off',
    'react/jsx-props-no-spreading': 'off',
    'react/jsx-filename-extension': [
      'error',
      {
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
      },
    ],
    'react/jsx-key': 2,
    'react/no-did-mount-set-state': 0,
    'react/no-did-update-set-state': 1,
    'react/no-direct-mutation-state': 2,
    'no-mixed-spaces-and-tabs': 0,
    // import rules
    'import/extensions': 'off',
    'import/no-unresolved': 'off',
    '@typescript-eslint/no-unused-vars': 'off',
    'no-plusplus': 'off',
    'react-hooks/exhaustive-deps': 'off',
  },
  globals: {
    definePageConfig: 'readonly',
  },
};
