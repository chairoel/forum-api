module.exports = {
  watchman: false,
  testEnvironment: 'node',
  testMatch: ['**/_test/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/jest.env.js'],
  collectCoverageFrom: ['src/**/*.js'],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
};
