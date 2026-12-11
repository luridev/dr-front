import { expect, test } from '~/tests/playwright/fixtures';

const story = 'feedback/components/DrMessage/DrMessageGallery';

test.describe('DrMessage', () => {
  test('long paths wrap and text alignment follows the reading direction', async ({ mount, page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const root = await mount(story);
    const details = root.locator('.DrMessage_variant_warning .DrMessage__message');
    const centered = root.locator('.DrMessage_align_center .DrMessage__message');

    expect(await details.innerText()).toContain('\n');

    for (const direction of ['ltr', 'rtl']) {
      await root.evaluate((element, value) => {
        element.setAttribute('dir', value);
      }, direction);

      await expect(details).toHaveCSS('direction', direction);
      await expect(details).toHaveCSS('text-align', 'start');
      await expect(centered).toHaveCSS('text-align', 'center');

      const fits = await details.evaluate((element) =>
        element.scrollWidth <= element.clientWidth && element.getBoundingClientRect().width <= window.innerWidth);

      expect(fits).toBe(true);
    }
  });

  for (const theme of ['light', 'dark']) {
    test(`message text meets normal text contrast on both ${theme} surfaces`, async ({ mount }) => {
      const root = await mount(story);
      await root.getByRole('button', { name: 'Simulate failure' }).click();
      await expect(root.getByRole('alert')).toBeVisible();

      const measurements = await root.evaluate((element, value) => {
        element.ownerDocument.documentElement.dataset.theme = value;

        function luminance(color: string) {
          const [red, green, blue] = color.match(/[\d.]+/g)?.map((channel) => {
            const ratio = Number(channel) / 255;

            return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
          }) ?? [];

          if (red === undefined || green === undefined || blue === undefined) {
            throw new Error(`Expected RGB color, got ${color}`);
          }

          return red * 0.2126 + green * 0.7152 + blue * 0.0722;
        }

        const texts = Array.from(element.querySelectorAll('.DrMessage__title, .DrMessage__message, .DrMessage__note'));

        return ['base', 'primary'].flatMap((surface) => {
          element.style.backgroundColor = `var(--dr-color-background-${surface})`;
          const background = luminance(getComputedStyle(element).backgroundColor);

          return texts.map((text) => {
            const color = getComputedStyle(text).color;
            const foreground = luminance(color);
            const contrast = (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05);

            return { color, surface, contrast };
          });
        });
      }, theme);

      expect(measurements.length).toBeGreaterThan(0);

      for (const { color, surface, contrast } of measurements) {
        expect(contrast, `${color} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
