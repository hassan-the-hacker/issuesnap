import { expect, test } from '@playwright/test';

test.describe('IssueSnap public flows & theme', () => {
  test('renders landing page, free note, and toggles dark/light mode', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: /Create clear bug reports/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(/IssueSnap is free to use/i).first(),
    ).toBeVisible();

    const html = page.locator('html');
    const toggle = page.getByTestId('theme-toggle');

    await toggle.click();
    await expect(html).toHaveClass(/dark/);

    await page.reload();
    await expect(html).toHaveClass(/dark/);

    await toggle.click();
    await expect(html).not.toHaveClass(/dark/);
  });

  test('redirects logged-out user from protected dashboard to login', async ({
    page,
  }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole('heading', { name: /Welcome Back/i }),
    ).toBeVisible();
  });

  test('validates sign-up email, weak password, and mismatched passwords', async ({
    page,
  }) => {
    await page.goto('/signup');

    await page.getByLabel('Email Address').fill('invalid-email');
    await page.getByLabel('Password', { exact: true }).fill('weak');
    await page.getByLabel('Confirm Password').fill('weak');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(
      page.getByText('Please enter a valid email address.'),
    ).toBeVisible();

    await page.getByLabel('Full Name').fill('QA Tester');
    await page.getByLabel('Email Address').fill('qa@example.com');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(
      page.getByText('Your password does not meet all security requirements.'),
    ).toBeVisible();

    await page
      .getByLabel('Password', { exact: true })
      .fill('StrongPass12!');
    await page.getByLabel('Confirm Password').fill('DifferentPass12!');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page.getByText('Passwords do not match.').first()).toBeVisible();
  });

  test('footer links lead to real pages and unknown routes show 404', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(
      page.getByRole('heading', { name: 'Privacy Policy' }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Terms of Use' }).click();
    await expect(
      page.getByRole('heading', { name: 'Terms of Use' }),
    ).toBeVisible();

    await page.goto('/non-existent-route');
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
  });
});
