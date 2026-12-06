/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // Tests live only in root __tests__/; only *.test / *.spec files run, so __tests__/utils holds helpers.
  testMatch: ['<rootDir>/__tests__/**/*.(test|spec).[jt]s?(x)'],
  collectCoverage: true,
  collectCoverageFrom: ['src/**/*.{js,jsx,ts,tsx}', '!src/**/*.test.{js,jsx,ts,tsx}', '!src/app/**'],
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  coverageDirectory: 'coverage',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // immer's "react-native" export condition points at an untransformed ESM build — force the CJS one.
    '^immer$': '<rootDir>/node_modules/immer/dist/cjs/index.js',
  },
  passWithNoTests: true,
};
