const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  fs.mkdirSync('artifacts', { recursive: true });

  for (const viewport of [
    { name: 'mobile-360x800', width: 360, height: 800, mobile: true },
    { name: 'mobile-390x844', width: 390, height: 844, mobile: true },
    { name: 'tablet-768x1024', width: 768, height: 1024, mobile: false },
    { name: 'laptop-1024x768', width: 1024, height: 768, mobile: false },
    { name: 'desktop-1366x900', width: 1366, height: 900, mobile: false },
    { name: 'wide-1920x1080', width: 1920, height: 1080, mobile: false }
  ]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, isMobile: viewport.mobile });
    page.on('pageerror', error => failures.push(viewport.name + ' page error: ' + error.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      document.getElementById('authScreen')?.classList.add('hidden');
      document.getElementById('studentApp')?.classList.remove('hidden');
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(250);

    // Exactly one appearance button cycles through Default -> Day -> Night -> Default.
    const themeControlCount = await page.locator('[data-theme-toggle]').count();
    const oldChoiceCount = await page.locator('[data-theme-choice]').count();
    if (themeControlCount !== 1 || oldChoiceCount !== 0) failures.push(viewport.name + ': expected exactly one appearance toggle and no separate theme choices');
    const themeButton = page.locator('[data-theme-toggle]');
    if (themeControlCount === 1) {
      const initialTheme = await themeButton.getAttribute('data-current-theme');
      if (initialTheme !== 'default') failures.push(viewport.name + ': appearance toggle should start in Default theme');
      await themeButton.click();
      let currentTheme = await themeButton.getAttribute('data-current-theme');
      if (currentTheme !== 'day' || !(await themeButton.innerText()).includes('Day')) failures.push(viewport.name + ': first click should switch to Day');
      await themeButton.click();
      currentTheme = await themeButton.getAttribute('data-current-theme');
      if (currentTheme !== 'night' || !(await themeButton.innerText()).includes('Night')) failures.push(viewport.name + ': second click should switch to Night');
      await themeButton.click();
      currentTheme = await themeButton.getAttribute('data-current-theme');
      if (currentTheme !== 'default' || !(await themeButton.innerText()).includes('Default')) failures.push(viewport.name + ': third click should return to Default');
    }

    const initial = await page.evaluate(() => {
      const app = document.querySelector('#studentApp');
      const auth = document.querySelector('#authScreen');
      const topbar = document.querySelector('.topbar');
      const content = document.querySelector('.content');
      const active = document.querySelector('.page.active');
      const dock = document.querySelector('.mobile-dock');
      const profile = document.querySelector('#profilePopover');
      const focusSettings = document.querySelector('.dash-focus-settings');
      const rect = element => {
        const r = element.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) };
      };
      return {
        authDisplay: getComputedStyle(auth).display, profileDisplay: getComputedStyle(profile).display,
        profileAriaHidden: profile.getAttribute('aria-hidden'), focusSettingsBg: getComputedStyle(focusSettings).backgroundColor,
        app: rect(app), topbar: rect(topbar), content: rect(content), active: rect(active),
        dock: dock ? rect(dock) : null,
        scrollY: window.scrollY,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        appDisplay: getComputedStyle(app).display,
        activeDisplay: getComputedStyle(active).display
      };
    });

    if (initial.authDisplay !== 'none') failures.push(viewport.name + ': hidden auth overlay still intercepts the app');
    if (initial.profileDisplay !== 'none' || initial.profileAriaHidden !== 'true') failures.push(viewport.name + ': profile preview is visible before the avatar is clicked');
    if (initial.focusSettingsBg === 'rgba(0, 0, 0, 0)' || initial.focusSettingsBg === 'transparent') failures.push(viewport.name + ': dashboard focus settings control is missing its visual styling');
    if (initial.scrollY > 5) failures.push(viewport.name + ': page starts scrolled (' + initial.scrollY + ')');
    if (initial.scrollWidth > initial.viewportWidth) failures.push(viewport.name + ': horizontal overflow (' + initial.scrollWidth + ' > ' + initial.viewportWidth + ')');
    if (initial.topbar.top > 8) failures.push(viewport.name + ': header is displaced down the page (' + initial.topbar.top + 'px)');
    if (initial.content.top > (viewport.mobile ? 90 : 110)) failures.push(viewport.name + ': content begins too far below header (' + initial.content.top + 'px)');
    if (initial.active.height < 100) failures.push(viewport.name + ': active page is not visibly laid out (' + initial.active.height + 'px)');
    if (viewport.mobile && (!initial.dock || initial.dock.bottom > viewport.height + 2)) failures.push(viewport.name + ': mobile navigation dock is missing or outside viewport');

    await page.screenshot({ path: path.join('artifacts', viewport.name + '.png'), fullPage: true });
    await page.locator('#avatar').click();
    const profileOpens = await page.locator('#profilePopover').evaluate(el => el.classList.contains('open') && getComputedStyle(el).display !== 'none' && el.getAttribute('aria-hidden') === 'false');
    if (!profileOpens) failures.push(viewport.name + ': avatar does not open the profile preview');
    await page.locator('#closeProfilePopover').click();
    const profileCloses = await page.locator('#profilePopover').evaluate(el => !el.classList.contains('open') && getComputedStyle(el).display === 'none' && el.getAttribute('aria-hidden') === 'true');
    if (!profileCloses) failures.push(viewport.name + ': profile preview does not close cleanly');
    if (viewport.mobile) {
      await page.locator('.mobile-dock [data-page="planner"]').click();
      await page.waitForTimeout(100);
      const plannerVisible = await page.locator('#page-planner').evaluate(el => el.classList.contains('active') && getComputedStyle(el).display !== 'none');
      if (!plannerVisible) failures.push('mobile: planner navigation did not activate its page');
      await page.screenshot({ path: 'artifacts/mobile-planner.png', fullPage: true });
    } else {
      await page.locator('.sidebar [data-page="career"]').click();
      await page.waitForTimeout(100);
      const careerVisible = await page.locator('#page-career').evaluate(el => el.classList.contains('active') && getComputedStyle(el).display !== 'none');
      if (!careerVisible) failures.push('desktop: sidebar navigation did not activate its page');
    }
    console.log(viewport.name, JSON.stringify(initial));
    await page.close();
  }

  await browser.close();
  if (failures.length) {
    console.error('\nUI smoke test failures:\n- ' + failures.join('\n- '));
    process.exit(1);
  }
  console.log('\nStudent Hub responsive smoke tests passed.');
})().catch(error => { console.error(error); process.exit(1); });
