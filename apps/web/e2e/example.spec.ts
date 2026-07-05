import { test, expect } from '@playwright/test';

test('homepage redirects to login', async ({ page }) => {
  await page.goto('/');

  // 未登录时应跳转到登录页
  await expect(page).toHaveURL(/\/auth\/login/);
});

test('login page has correct elements', async ({ page }) => {
  await page.goto('/auth/login');

  // 检查页面标题
  await expect(page.getByRole('heading', { name: /登录/i })).toBeVisible();

  // 检查表单元素
  await expect(page.getByLabel(/邮箱/i)).toBeVisible();
  await expect(page.getByLabel(/密码/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /登录/i })).toBeVisible();

  // 检查注册链接
  await expect(page.getByText(/立即注册/i)).toBeVisible();
});
