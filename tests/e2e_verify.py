import os
import sys
import json
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:4173/"
OUT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/50732fb2-6b43-432a-a990-4859eadaf714/screenshots"
os.makedirs(OUT_DIR, exist_ok=True)

failures = []
passed = []

def check(name, condition, detail=""):
    if condition:
        passed.append(name)
        print(f"PASS: {name}" + (f" ({detail})" if detail else ""))
    else:
        failures.append(f"{name}: {detail}")
        print(f"FAIL: {name} -- {detail}")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # 1. Auth screen + Theme segmented control verification
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    console_errors = []
    page_errors = []
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT_DIR}/auth-day-1440.png", full_page=True)

    check("Auth screen renders Sign In", page.get_by_role("heading", name="Welcome back").is_visible())

    # Verify SINGLE unified theme segmented control on Auth
    tinfo = page.evaluate("""() => {
      const groups = document.querySelectorAll('.theme-segmented');
      const btns = [...document.querySelectorAll('[data-theme-choice]')];
      const rects = btns.map(b => b.getBoundingClientRect());
      return {
        groupCount: groups.length,
        btnCount: btns.length,
        choices: btns.map(b => b.dataset.themeChoice),
        tops: [...new Set(rects.map(r => Math.round(r.top)))],
        gap: groups[0] ? getComputedStyle(groups[0]).gap : null,
        radius: groups[0] ? getComputedStyle(groups[0]).borderRadius : null
      };
    }""")
    check("Auth single theme selector", tinfo["groupCount"] == 1 and tinfo["choices"] == ["default", "day", "night"] and len(tinfo["tops"]) == 1, str(tinfo))

    # Enter Review Preview Mode
    page.get_by_role("button", name="Explore Full App (Review Preview Mode)").click()
    page.wait_for_timeout(500)
    check("Enters Dashboard after Preview Mode", "#/dashboard" in page.url, page.url)

    # Check Dashboard day screenshot
    page.screenshot(path=f"{OUT_DIR}/dashboard-day-1440.png", full_page=True)

    # Verify SINGLE unified theme selector inside AppShell
    app_tinfo = page.evaluate("""() => {
      const groups = document.querySelectorAll('.theme-segmented');
      const btns = [...document.querySelectorAll('[data-theme-choice]')];
      return {
        groupCount: groups.length,
        btnCount: btns.length,
        choices: btns.map(b => b.dataset.themeChoice),
      };
    }""")
    check("App has EXACTLY ONE theme selector", app_tinfo["groupCount"] == 1 and app_tinfo["btnCount"] == 3, str(app_tinfo))

    # Switch Day -> Night and verify persistence across reload
    page.locator('[data-theme-choice="night"]').click()
    page.wait_for_timeout(300)
    is_dark = page.evaluate("() => document.documentElement.dataset.theme === 'night' && document.documentElement.classList.contains('dark')")
    check("Night theme applies dark class", is_dark)
    page.screenshot(path=f"{OUT_DIR}/dashboard-night-1440.png", full_page=True)

    # Check no unintended white cards in Night mode
    white_cards = page.evaluate("""() => {
      const cards = [...document.querySelectorAll('.glass-card, .solid-card')];
      return cards.filter(el => getComputedStyle(el).backgroundColor === 'rgb(255, 255, 255)').length;
    }""")
    check("Zero pure-white cards in Night mode", white_cards == 0, f"found {white_cards}")

    page.reload(wait_until="networkidle")
    page.wait_for_timeout(400)
    persisted_dark = page.evaluate("() => document.documentElement.dataset.themeMode === 'night' && document.documentElement.classList.contains('dark')")
    check("Night theme persists after reload", persisted_dark)

    # Switch back to Day for remaining screenshots
    page.locator('[data-theme-choice="day"]').click()
    page.wait_for_timeout(250)

    # 2. Study Planner CRUD + persistence
    page.goto(f"{BASE_URL}#/planner", wait_until="networkidle")
    page.wait_for_timeout(300)
    page.get_by_role("button", name="New Task").click()
    page.get_by_placeholder("e.g. Revise Graph BFS/DFS patterns").fill("Revise Dynamic Programming")
    page.locator('form select').select_option("High")
    page.get_by_role("button", name="Add Task").click()
    page.wait_for_timeout(300)
    check("Planner task created", page.get_by_text("Revise Dynamic Programming").is_visible())

    # Edit task -> Low priority
    page.get_by_role("button", name="Edit Revise Dynamic Programming").click()
    page.locator('form select').select_option("Low")
    page.get_by_role("button", name="Save Changes").click()
    page.wait_for_timeout(350)
    check("Planner task priority updated to Low", page.locator("span", has_text="Low").first.is_visible())

    # Complete task
    page.get_by_role("checkbox", name="Mark Revise Dynamic Programming complete").check()
    page.wait_for_timeout(250)
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(300)
    check("Planner task persists after reload", page.get_by_text("Revise Dynamic Programming").is_visible())

    # Screenshot Planner
    page.screenshot(path=f"{OUT_DIR}/planner-day-1440.png", full_page=True)

    # Delete task with confirm dialog
    page.get_by_role("button", name="Delete Revise Dynamic Programming").click()
    page.get_by_role("button", name="Delete", exact=True).click()
    page.wait_for_timeout(450)
    check("Planner task deleted cleanly", page.locator("main").get_by_text("Revise Dynamic Programming").count() == 0)

    # 3. Quizzes randomization + scoring + history
    page.goto(f"{BASE_URL}#/quizzes", wait_until="networkidle")
    page.wait_for_timeout(300)
    page.get_by_role("button", name="Start Timed Quiz").click()
    page.wait_for_timeout(250)
    q1_first = page.locator("h2").first.inner_text()

    # Answer all 6 questions quickly
    for i in range(6):
        page.locator("button:has(span.rounded-full)").first.click()
        if i < 5:
            page.get_by_role("button", name="Next").click()
        else:
            page.get_by_role("button", name="Submit Quiz").click()
        page.wait_for_timeout(100)
    check("Quiz score calculated & shown", page.get_by_text("You scored").is_visible())
    page.get_by_role("button", name="New Randomized Set").click()
    page.wait_for_timeout(200)
    q2_first = page.locator("h2").first.inner_text()
    check("Quiz randomizes questions on retry", q1_first != q2_first, f"'{q1_first[:30]}' vs '{q2_first[:30]}'")

    # 4. Profile avatar popover -> edit -> save -> reload
    page.locator("#profile-avatar-trigger").click()
    page.wait_for_timeout(200)
    check("Avatar opens profile popover", page.locator("#profile-popover").is_visible())
    page.get_by_role("button", name="View & Edit Profile").click()
    page.wait_for_timeout(250)
    page.get_by_placeholder("e.g. NIT Warangal / Delhi University").fill("NIT Trichy")
    page.get_by_role("button", name="Save Profile Changes").click()
    page.wait_for_timeout(300)
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(300)
    inst_val = page.get_by_placeholder("e.g. NIT Warangal / Delhi University").input_value()
    check("Profile edits persist after reload", inst_val == "NIT Trichy", inst_val)

    # 5. Visit ALL 18 routes and check zero errors & zero overflow
    routes = [
        "/dashboard", "/activity", "/resources", "/coding", "/quizzes",
        "/assistant", "/upsc", "/planner", "/timetable", "/tools",
        "/career", "/resume", "/opportunities", "/community", "/updates",
        "/markets", "/profile", "/settings"
    ]
    for r in routes:
        page.goto(f"{BASE_URL}#{r}", wait_until="networkidle")
        page.wait_for_timeout(150)
        ov = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        has_h1 = page.locator("h1").count() >= 1
        check(f"Route {r}", not ov and has_h1, f"overflow={ov}, has_h1={has_h1}")

    # Capture coding, tools, and resume screenshots
    page.goto(f"{BASE_URL}#/coding", wait_until="networkidle")
    page.wait_for_timeout(200)
    page.screenshot(path=f"{OUT_DIR}/coding-day-1440.png", full_page=True)

    page.goto(f"{BASE_URL}#/tools", wait_until="networkidle")
    page.wait_for_timeout(200)
    page.get_by_role("button", name="Attendance").click()
    page.wait_for_timeout(150)
    check("Attendance calculator works", page.get_by_text("71.11%").is_visible())

    page.goto(f"{BASE_URL}#/resources", wait_until="networkidle")
    page.wait_for_timeout(200)
    page.get_by_placeholder("Search courses, docs, NCERT, Python...").fill("NPTEL")
    page.wait_for_timeout(150)
    check("Resource search filters accurately", page.get_by_text("NPTEL Courses").is_visible() and page.get_by_text("MDN Web Docs").count() == 0)

    # 6. Responsive viewports check (360, 390, 768, 1024, 1440, 1920)
    for w, h in [(360, 800), (390, 844), (768, 1024), (1024, 768), (1920, 1080)]:
        page.set_viewport_size({"width": w, "height": h})
        page.goto(f"{BASE_URL}#/dashboard", wait_until="networkidle")
        page.wait_for_timeout(250)
        ov = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })")
        check(f"Viewport {w}x{h} no overflow", ov["sw"] <= ov["iw"] + 1, str(ov))
        if w == 390:
            page.screenshot(path=f"{OUT_DIR}/dashboard-mobile-390.png", full_page=False)
            page.locator('[data-theme-choice="night"]').click()
            page.wait_for_timeout(250)
            page.screenshot(path=f"{OUT_DIR}/dashboard-mobile-night-390.png", full_page=False)
            page.locator('[data-theme-choice="day"]').click()
            page.wait_for_timeout(200)
            # Check mobile drawer opens cleanly
            page.get_by_role("button", name="Open menu").click()
            page.wait_for_timeout(250)
            check("Mobile drawer opens", page.get_by_role("button", name="Close navigation").is_visible())
            page.get_by_role("button", name="Close navigation").click()
            page.goto(f"{BASE_URL}#/tools", wait_until="networkidle")
            page.wait_for_timeout(200)
            page.screenshot(path=f"{OUT_DIR}/tools-mobile-390.png", full_page=False)
        if w == 768:
            page.screenshot(path=f"{OUT_DIR}/dashboard-tablet-768.png", full_page=False)

    check("Zero uncaught page errors", len(page_errors) == 0, str(page_errors))
    # Ignore favicon 404 or font offline network warnings if any, report real JS errors
    real_console = [e for e in console_errors if "favicon" not in e.lower()]
    check("Zero console errors", len(real_console) == 0, str(real_console[:5]))

    browser.close()

print(f"\nSUMMARY: {len(passed)} passed, {len(failures)} failed")
if failures:
    print("FAILURES:")
    for f in failures:
        print(" -", f)
    sys.exit(1)
