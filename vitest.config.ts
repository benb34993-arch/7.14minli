import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    exclude: ['node_modules', 'dist'],
    testTimeout: 30000,
    hookTimeout: 30000,
    reporters: ['default'],
    // 批量测试时不显示每个用例的详细信息
    // 用 --reporter=verbose 可以看详情
  },
});
