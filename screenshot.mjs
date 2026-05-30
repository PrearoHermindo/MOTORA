import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });

// Screenshot login page
await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
await page.screenshot({ path: '/tmp/ss_login.png', fullPage: true });
console.log('LOGIN screenshot saved');

// Register
await page.goto('http://localhost:4200/register', { waitUntil: 'networkidle' });
await page.screenshot({ path: '/tmp/ss_register.png', fullPage: true });
console.log('REGISTER screenshot saved');

// Login with test user
await page.goto('http://localhost:4200/login', { waitUntil: 'networkidle' });
await page.fill('input[type="email"], input[formControlName="email"]', 'teste@motora.com');
await page.fill('input[type="password"], input[formControlName="password"]', 'senha123');
await page.screenshot({ path: '/tmp/ss_login_filled.png', fullPage: true });
await page.click('button[type="submit"]');
await page.waitForTimeout(2000);
await page.screenshot({ path: '/tmp/ss_after_login.png', fullPage: true });
console.log('AFTER LOGIN screenshot saved');

// Dashboard
await page.waitForTimeout(1000);
await page.screenshot({ path: '/tmp/ss_dashboard.png', fullPage: true });
console.log('DASHBOARD screenshot saved');

await browser.close();


