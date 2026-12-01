import { defineConfig } from 'vitest/config';
// 20s per test: this Mac (Intel, 8GB) often runs the heavy tests past the 5s default when it is busy.
export default defineConfig({ test: { environment: 'node', testTimeout: 20_000 } });
