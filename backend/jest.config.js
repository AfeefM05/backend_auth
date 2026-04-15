module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testTimeout: 30000,
    roots: ['<rootDir>/src'],
    testMatch: ['**/__tests__/**/*.test.ts'],
    moduleFileExtensions: ['ts', 'js', 'json'],
    transform: {
        '^.+\\.ts$': ['ts-jest', {
            tsconfig: {
                target: 'es2022',
                module: 'commonjs',
                esModuleInterop: true,
                strict: true,
                skipLibCheck: true,
                types: ['jest'],
            },
        }],
    },
};
