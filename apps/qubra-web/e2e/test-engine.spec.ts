import { test, expect } from '@playwright/test';

test.describe('Test Engine', () => {
  test('should allow a user to start and submit a test', async ({ page }) => {
    // 1. Mock API for get available tests
    await page.route('**/api/tests/available', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          testList: [
            { id: '1', title: 'Mock Test 1', mode: 'mock', duration: '30 Min' }
          ]
        }),
      });
    });

    // 2. Go to dashboard and select test
    await page.goto('/dashboard');
    // For this e2e, we would click on a test, but let's assume we go directly to test screen
    // after generating a session.
    
    // 3. Mock generating session
    await page.route('**/api/tests/generate', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessionId: 'session-123' }),
      });
    });

    await page.goto('/tests/session-123');

    // 4. Mock test session details
    await page.route('**/api/tests/session-123', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'session-123',
          durationMinutes: 30,
          remainingSeconds: 1800,
          savedAnswers: {},
          items: [
            {
              question: {
                id: 'q1',
                questionEn: 'What is 2+2?',
                optionsEn: ['3', '4', '5', '6'],
                difficulty: 'easy'
              }
            }
          ]
        }),
      });
    });

    // 5. Select answer
    await expect(page.getByText('What is 2+2?')).toBeVisible();
    
    // Intercept answer sync
    await page.route('**/api/tests/session-123/sync', route => {
      route.fulfill({ status: 200 });
    });

    await page.getByText('4', { exact: true }).click();
    
    // 6. Submit test
    await page.route('**/api/tests/submit', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ attemptId: 'attempt-123' }),
      });
    });

    await page.getByRole('button', { name: /Submit Test/i }).click();
    await page.getByRole('button', { name: /Confirm Submit/i }).click();

    // 7. Should redirect to results page
    await expect(page).toHaveURL(/\/tests\/results\/attempt-123/);
  });
});
