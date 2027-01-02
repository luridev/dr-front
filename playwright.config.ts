import { defineConfig } from '@playwright/test';

const host = '127.0.0.1';
const port = 4323;
const hostURL = `http://${host}:${port}/?view=canvas&theme=light`;

const crossBrowserTests = [
  'src/actions/components/DrButtonBase/*.pwtest.ts',
  'src/actions/components/DrIconButton/*.pwtest.ts',
  'src/actions/components/DrButton/DrButtonFocusSpacing.pwtest.ts',
  'src/actions/components/DrButton/DrButtonFocusRing/*.pwtest.ts',
  'src/actions/components/DrButton/DrButtonContract/DrButtonContract.pwtest.ts',
  'src/forms/components/DrControl/DrControlFocusSpacing.pwtest.ts',
  'src/forms/components/DrControl/DrControlDisabledActions.pwtest.ts',
  'src/forms/components/DrCheckbox/*.pwtest.ts',
  'src/actions/components/DrButton/DrButtonContract/DrButtonForm.pwtest.ts',
  'src/forms/components/DrInput/DrInputMaxLength/*.pwtest.ts',
  'src/forms/components/DrInput/DrInputNativeAttributes/*.pwtest.ts',
  'src/forms/components/DrInput/DrInputMasking/DrInputEditing.pwtest.ts',
  'src/forms/components/DrInput/DrInputLayout.pwtest.ts',
  'src/forms/components/DrInput/DrInputGeometry.pwtest.ts',
  'src/forms/components/DrInputBase/**/*.pwtest.ts',
  'src/forms/components/DrAutocomplete/**/*.pwtest.ts',
  'src/forms/components/DrInputNumber/DrInputNumberControls.pwtest.ts',
  'src/forms/components/DrInputTime/DrInputTimePeriod.pwtest.ts',
  'src/forms/components/DrMaskedInput/DrMaskedInputEditing.pwtest.ts',
  'src/forms/components/DrRadioGroup/*.pwtest.ts',
  'src/forms/components/DrSelect/**/*.pwtest.ts',
  'src/forms/components/DrTextarea/DrTextareaPlayground/DrTextareaClear.pwtest.ts',
  'src/feedback/toasts/components/DrToastHost/DrToastFocus.pwtest.ts',
  'src/feedback/components/DrProgress/DrProgress.pwtest.ts',
  'src/layout/components/DrResizeHandle/DrResizeHandle.pwtest.ts',
  'src/dialogs/**/*.pwtest.ts',
  'src/overlays/**/*.pwtest.ts',
  'src/collections/**/*.pwtest.ts',
  'src/configuration/**/DrFrontProviderGallery.pwtest.ts',
  'src/configuration/**/DrConfigProviderGallery.pwtest.ts',
];

export default defineConfig({
  testDir: '.',
  testMatch: ['src/**/*.pwtest.ts', 'gallery/**/*.pwtest.ts'],
  testIgnore: ['**/.local/**', '**/.stryker-tmp/**'],
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL: hostURL,
    colorScheme: 'light',
    locale: 'en-US',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'components', use: { browserName: 'chromium' } },
    { name: 'firefox', testMatch: crossBrowserTests, use: { browserName: 'firefox' } },
    {
      name: 'webkit',
      testMatch: crossBrowserTests,
      use: {
        browserName: 'webkit',
        // Match Safari 26.4+ for CSS zoom. WebKit on Windows and Linux defaults to hiding currentCSSZoom.
        launchOptions: {
          args: ['--webkit-settings={"EnableElementCurrentCSSZoom":true}'],
        },
      },
    },
  ],
  webServer: {
    command: 'npm run test:e2e:serve',
    url: hostURL,
    reuseExistingServer: false,
  },
});
