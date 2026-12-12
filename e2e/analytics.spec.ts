import { test, expect } from '@playwright/test';
import {
  resetTestDatabase,
  testPrisma,
  COLLECTOR_PASSWORD,
  STAFF_PASSWORD,
} from './helpers/test-db.js';

test.describe('F-08 / D3-I2: Daily Service Analytics E2E Flow', () => {
  test.beforeEach(async () => {
    await resetTestDatabase();
    await testPrisma.series.updateMany({ where: { code: { in: ['CRY', 'LAB'] } }, data: { isActive: true } });
    await testPrisma.series.updateMany({ where: { code: 'SKP' }, data: { isActive: false } });
  });

  test.afterAll(async () => {
    await resetTestDatabase();
  });

  test('staff views accurate daily analytics after completed and cancelled CRY tickets with zero mobile overflow', async ({
    browser,
  }) => {
    const collectorContext = await browser.newContext();
    const staffContext = await browser.newContext();
    const collectorPage = await collectorContext.newPage();
    const staffPage = await staffContext.newPage();

    try {
      // 1. Collector 1 logs in and joins CRY-001
      await collectorPage.goto('/login');
      await collectorPage.fill('#username-input', 'collector1');
      await collectorPage.fill('#password-input', COLLECTOR_PASSWORD);
      await collectorPage.click('button[type="submit"]');
      await expect(collectorPage).toHaveURL(/\/series/);

      await collectorPage.locator('.card[data-series="CRY"] button', { hasText: 'เข้าคิว (Join Queue)' }).click();
      await expect(collectorPage).toHaveURL(/\/my-ticket/);
      await expect(collectorPage.locator('.virtual-ticket-card[data-series="CRY"]')).toContainText('CRY-001');

      // 2. Staff Crybaby logs in, calls CRY-001 -> Verify & Start -> Complete
      await staffPage.goto('/login');
      await staffPage.fill('#username-input', 'staff_crybaby');
      await staffPage.fill('#password-input', STAFF_PASSWORD);
      await staffPage.click('button[type="submit"]');
      await expect(staffPage).toHaveURL(/\/staff\/counter/);

      await staffPage.getByRole('button', { name: /เรียกคิวถัดไป|call next/i }).click();
      await expect(staffPage.getByRole('button', { name: /verify & start/i })).toBeVisible();
      await staffPage.getByRole('button', { name: /verify & start/i }).click();
      await expect(staffPage.getByRole('button', { name: /เสร็จสิ้น|complete/i })).toBeVisible();
      await staffPage.getByRole('button', { name: /เสร็จสิ้น|complete/i }).click();
      await expect(staffPage.getByText(/ยังไม่มีคิวที่กำลังให้บริการ/i)).toBeVisible();

      // 3. Collector 1 joins CRY-002 then cancels it
      await collectorPage.goto('/series');
      await collectorPage.locator('.card[data-series="CRY"] button', { hasText: 'เข้าคิว (Join Queue)' }).click();
      await expect(collectorPage).toHaveURL(/\/my-ticket/);
      await expect(collectorPage.locator('.virtual-ticket-card[data-series="CRY"]')).toContainText('CRY-002');

      await collectorPage.getByRole('button', { name: 'ยกเลิกคิว' }).click();
      await collectorPage.getByRole('dialog').getByRole('button', { name: 'ยืนยันยกเลิกคิว' }).click();
      await expect(collectorPage.getByRole('heading', { name: 'ยังไม่มีบัตรคิว' })).toBeVisible();

      // 4. Staff switches to Analytics tab and verifies exact daily counts (Total=2, Completed=1, Cancelled=1, No-Show=0, 0.0%)
      await staffPage.getByRole('tab', { name: /สถิติประจำวัน|Analytics/i }).click();
      await expect(staffPage.getByTestId('analytics-series-CRY')).toBeVisible();
      await expect(staffPage.getByTestId('analytics-total-CRY')).toHaveText('2');
      await expect(staffPage.getByTestId('analytics-completed-CRY')).toHaveText('1');
      await expect(staffPage.getByTestId('analytics-cancelled-CRY')).toHaveText('1');
      await expect(staffPage.getByTestId('analytics-noshow-CRY')).toHaveText('0');
      await expect(staffPage.getByTestId('analytics-noshow-rate-CRY')).toHaveText('0.0%');

      // 5. Verify zero horizontal overflow on mobile viewport 375x667 (NFR-06)
      await staffPage.setViewportSize({ width: 375, height: 667 });
      const overflow = await staffPage.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    } finally {
      await collectorContext.close();
      await staffContext.close();
    }
  });
});
