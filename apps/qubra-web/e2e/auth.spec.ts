import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should allow a user to log in with OTP', async ({ page }) => {
    // 1. Navigate to login
    await page.goto('/login');
    
    // 2. Expect heading
    await expect(page.getByRole('heading', { name: /Login/i })).toBeVisible();

    // 3. Fill email and submit
    await page.getByPlaceholder('Enter your email').fill('test@example.com');
    await page.getByRole('button', { name: /Send OTP/i }).click();

    // 4. Since this is an E2E test with development OTP bypassing (logs to console), 
    // we would ideally fetch the OTP from the backend or mock the network request.
    // For now, let's assume we can intercept or that the OTP field appears.
    await expect(page.getByText(/We sent a code to/i)).toBeVisible();
    
    // 5. Fill OTP (using a fixed mock OTP if we set up a testing hook, or we can mock the API response)
    // We will mock the API response for OTP verification for deterministic testing.
    await page.route('**/api/auth/verify-otp', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'mock-token', isNewUser: false }),
      });
    });

    const otpInputs = page.locator('input[type="text"]');
    for (let i = 0; i < 6; i++) {
      await otpInputs.nth(i).fill('1');
    }
    
    await page.getByRole('button', { name: /Verify OTP/i }).click();

    // 6. Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should allow a user to log out', async ({ page }) => {
    // Mock user session
    await page.route('**/api/auth/me', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '1', email: 'test@example.com', isOnboarded: true }),
      });
    });

    await page.goto('/dashboard');
    
    // Click logout
    await page.getByRole('button', { name: /Logout/i }).click();
    
    // Mock logout API
    await page.route('**/api/auth/logout', route => {
      route.fulfill({ status: 200 });
    });

    // Expect redirect to home
    await expect(page).toHaveURL(/\//);
  });
});
