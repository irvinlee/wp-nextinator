import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['{test,format,converter,components}/**/*.test.{ts,tsx}'] },
});
