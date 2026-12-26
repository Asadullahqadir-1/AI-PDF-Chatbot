const nextJest = require('next/jest');

// Loads the Next.js settings, so that tests run the same code as the app
const createJestConfig = nextJest({ dir: './' });

module.exports = createJestConfig({
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  // Files that test the page start with "@jest-environment jsdom"
  testEnvironment: 'node',
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
});
