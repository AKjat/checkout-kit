import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import base from '../playwright.config';

const root = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'screenshots.ts',
  webServer: { ...(base.webServer as object), cwd: root } as typeof base.webServer,
  projects: [{ name: 'screenshots', use: { browserName: 'chromium', colorScheme: 'light' } }],
});
