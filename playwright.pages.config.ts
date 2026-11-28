import {defineConfig,devices} from '@playwright/test';
// Isolated candidate server: never reuse a root-hosted development app.
export default defineConfig({
 testDir:'./e2e',testMatch:'**/*.pages.ts',
 outputDir:'../workspace/quran-reader-artifacts/pages-test-results',
 reporter:[['list'],['json',{outputFile:'../workspace/quran-reader-artifacts/reports/pages-playwright-results.json'}]],
 use:{baseURL:'http://127.0.0.1:4175/quran-reader/',trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'npm run build && npm run preview -- --host 127.0.0.1 --port 4175 --strictPort',url:'http://127.0.0.1:4175/quran-reader/',reuseExistingServer:false,env:{VITE_BASE_PATH:'/quran-reader/',READER_AUDIO_MODE:'bundled',READER_AUDIO_LIBRARY:'',READER_COPY_AUDIO:'true'}},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}],
});
