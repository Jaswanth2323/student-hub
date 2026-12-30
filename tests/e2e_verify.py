import os
import sys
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

def cycle_theme_to(page, target):
    btn = page.locator('[data-testid="theme-selector"]')
    for _ in range(4):
        if btn.get_attribute("data-theme-mode") == target:
            return True
        btn.click()
        page.wait_for_timeout(180)
    return btn.get_attribute("data-theme-mode") == target

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    console_errors = []
    page_errors = []
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_timeout(350)
    check("Auth screen renders Sign In", page.get_by_role("heading", name="Welcome back").is_visible())

    # Verify EXACTLY ONE single merged theme button on Auth screen
    btn_count_auth = page.locator('[data-testid="theme-selector"]').count()
    check("Auth has exactly ONE merged theme button", btn_count_auth == 1, f"count={btn_count_auth}")

    # Capture Auth in Day Mode
    cycle_theme_to(page, "day")
    page.wait_for_timeout(200)
    page.screenshot(path=f"{OUT_DIR}/auth-day-1440.png", full_page=False)

    # Reset to default and enter preview
    cycle_theme_to(page, "default")
    page.get_by_role("button", name="Explore Full App (Review Preview Mode)").click()
    page.wait_for_timeout(450)
    check("Enters Dashboard after Preview Mode", "#/dashboard" in page.url, page.url)

    # Verify EXACTLY ONE single merged theme button inside AppShell
    btn_count_app = page.locator('[data-testid="theme-selector"]').count()
    check("App has exactly ONE merged theme button", btn_count_app == 1, f"count={btn_count_app}")

    # Verify cycling: default -> day -> night -> default
    page.locator('[data-testid="theme-selector"]').click()
    page.wait_for_timeout(180)
    m1 = page.locator('[data-testid="theme-selector"]').get_attribute("data-theme-mode")
    page.locator('[data-testid="theme-selector"]').click()
    page.wait_for_timeout(180)
    m2 = page.locator('[data-testid="theme-selector"]').get_attribute("data-theme-mode")
    page.locator('[data-testid="theme-selector"]').click()
    page.wait_for_timeout(180)
    m3 = page.locator('[data-testid="theme-selector"]').get_attribute("data-theme-mode")
    check("Single button cycles Default -> Day -> Night -> Default", [m1, m2, m3] == ["day", "night", "default"], f"{[m1, m2, m3]}")

    # Capture Day Dashboard
    cycle_theme_to(page, "day")
    page.wait_for_timeout(250)
    page.screenshot(path=f"{OUT_DIR}/dashboard-day-1440.png", full_page=False)

    # Switch to Night Mode and check persistence + zero white cards
    cycle_theme_to(page, "night")
    page.wait_for_timeout(250)
    is_dark = page.evaluate("() => document.documentElement.dataset.theme === 'night' && document.documentElement.classList.contains('dark')")
    check("Night theme applies dark class", is_dark)
    page.screenshot(path=f"{OUT_DIR}/dashboard-night-1440.png", full_page=False)

    white_cards = page.evaluate("""() => {
      const cards = [...document.querySelectorAll('.glass-card, .solid-card')];
      return cards.filter(el => getComputedStyle(el).backgroundColor === 'rgb(255, 255, 255)').length;
    }""")
    check("Zero pure-white cards in Night mode", white_cards == 0, f"found {white_cards}")

    page.reload(wait_until="networkidle")
    page.wait_for_timeout(350)
    persisted_dark = page.evaluate("() => document.documentElement.dataset.themeMode === 'night' && document.documentElement.classList.contains('dark')")
    check("Night theme persists after reload", persisted_dark)

    # Back to Day
    cycle_theme_to(page, "day")
    page.wait_for_timeout(200)

    # Planner CRUD
    page.goto(f"{BASE_URL}#/planner", wait_until="networkidle")
    page.wait_for_timeout(300)
    page.get_by_role("button", name="New Task").click()
    page.get_by_placeholder("e.g. Revise Graph BFS/DFS patterns").fill("Revise Dynamic Programming")
    page.locator('form select').select_option("High")
    page.get_by_role("button", name="Add Task").click()
    page.wait_for_timeout(300)
    check("Planner task created", page.get_by_text("Revise Dynamic Programming").is_visible())

    page.get_by_role("button", name="Edit Revise Dynamic Programming").click()
    page.locator('form select').select_option("Low")
    page.get_by_role("button", name="Save Changes").click()
    page.wait_for_timeout(350)
    check("Planner task priority updated to Low", page.locator("span", has_text="Low").first.is_visible())

    page.get_by_role("checkbox", name="Mark Revise Dynamic Programming complete").check()
    page.wait_for_timeout(200)
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(300)
    check("Planner task persists after reload", page.get_by_text("Revise Dynamic Programming").is_visible())

    page.get_by_role("button", name="Delete Revise Dynamic Programming").click()
    page.get_by_role("button", name="Delete", exact=True).click()
    page.wait_for_timeout(450)
    check("Planner task deleted cleanly", page.locator("main").get_by_text("Revise Dynamic Programming").count() == 0)

    # Quizzes strict category filtering + UPSC shortcut + randomization
    page.goto(f"{BASE_URL}#/upsc", wait_until="networkidle")
    page.get_by_role("link", name="Practice Polity / GS Quiz").click()
    page.wait_for_timeout(250)
    check("UPSC quiz shortcut pre-selects UPSC", page.locator("#quiz-category-select").input_value() == "UPSC")

    page.locator("#quiz-difficulty-select").select_option("Hard")
    page.locator("#quiz-count-select").select_option("3")
    page.get_by_role("button", name="Start UPSC Quiz").click()
    page.wait_for_timeout(200)
    upsc_badges_ok = True
    for i in range(3):
        badge = page.locator("main span", has_text="UPSC").first.is_visible()
        has_wrong = page.locator("main span").filter(has_text="Programming").count() > 0 or page.locator("main span").filter(has_text="Aptitude").count() > 0
        if not badge or has_wrong:
            upsc_badges_ok = False
        page.locator("button:has(span.rounded-full)").first.click()
        if i < 2:
            page.get_by_role("button", name="Next").click()
        else:
            page.get_by_role("button", name="Submit Quiz").click()
        page.wait_for_timeout(80)
    check("UPSC Hard quiz returns ONLY UPSC questions", upsc_badges_ok)
    check("Quiz score calculated & shown", page.get_by_text("You scored").is_visible())

    page.get_by_role("button", name="New Randomized Set").click()
    page.wait_for_timeout(200)
    q_retry_first = page.locator("h2").first.inner_text()
    check("UPSC retry serves fresh UPSC question", page.locator("main span", has_text="UPSC").first.is_visible() and len(q_retry_first) > 10)

    # Profile edit
    page.locator("#profile-avatar-trigger").click()
    page.wait_for_timeout(150)
    check("Avatar opens profile popover", page.locator("#profile-popover").is_visible())
    page.get_by_role("button", name="View & Edit Profile").click()
    page.wait_for_timeout(250)
    page.get_by_placeholder("e.g. NIT Warangal / Delhi University").fill("NIT Trichy")
    page.get_by_role("button", name="Save Profile Changes").click()
    page.wait_for_timeout(250)
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(250)
    check("Profile edits persist after reload", page.get_by_placeholder("e.g. NIT Warangal / Delhi University").input_value() == "NIT Trichy")

    # All 18 routes
    routes = [
        "/dashboard", "/activity", "/resources", "/coding", "/quizzes",
        "/assistant", "/upsc", "/planner", "/timetable", "/tools",
        "/career", "/resume", "/opportunities", "/community", "/updates",
        "/markets", "/profile", "/settings"
    ]
    for r in routes:
        page.goto(f"{BASE_URL}#{r}", wait_until="networkidle")
        page.wait_for_timeout(120)
        ov = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        has_h1 = page.locator("h1").count() >= 1
        check(f"Route {r}", not ov and has_h1, f"overflow={ov}, has_h1={has_h1}")

    # Tools & Resources functional checks
    page.goto(f"{BASE_URL}#/tools", wait_until="networkidle")
    page.get_by_role("button", name="Attendance").click()
    page.wait_for_timeout(120)
    check("Attendance calculator works", page.get_by_text("71.11%").is_visible())

    page.goto(f"{BASE_URL}#/resources", wait_until="networkidle")
    page.get_by_placeholder("Search courses, docs, NCERT, Python...").fill("NPTEL")
    page.wait_for_timeout(120)
    check("Resource search filters accurately", page.get_by_text("NPTEL Courses").is_visible() and page.get_by_text("MDN Web Docs").count() == 0)

    # Responsive viewports
    for w, h in [(360, 800), (390, 844), (768, 1024), (1024, 768), (1920, 1080)]:
        page.set_viewport_size({"width": w, "height": h})
        page.goto(f"{BASE_URL}#/dashboard", wait_until="networkidle")
        page.wait_for_timeout(200)
        ov = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })")
        check(f"Viewport {w}x{h} no overflow", ov["sw"] <= ov["iw"] + 1, str(ov))
        if w == 390:
            header_h = page.evaluate("() => document.querySelector('header')?.getBoundingClientRect().height || 0")
            check("Mobile header is compact single row", header_h <= 62, f"height={header_h}px")
            page.screenshot(path=f"{OUT_DIR}/dashboard-mobile-390.png", full_page=False)
            cycle_theme_to(page, "night")
            page.wait_for_timeout(220)
            page.screenshot(path=f"{OUT_DIR}/dashboard-mobile-night-390.png", full_page=False)
            cycle_theme_to(page, "day")
            page.wait_for_timeout(180)
            page.get_by_role("button", name="Open menu").click()
            page.wait_for_timeout(220)
            check("Mobile drawer opens", page.get_by_role("button", name="Close navigation").is_visible())
            page.get_by_role("button", name="Close navigation").click()
        if w == 768:
            page.screenshot(path=f"{OUT_DIR}/dashboard-tablet-768.png", full_page=False)

    check("Zero uncaught page errors", len(page_errors) == 0, str(page_errors))
    real_console = [e for e in console_errors if "favicon" not in e.lower()]
    check("Zero console errors", len(real_console) == 0, str(real_console[:5]))
    browser.close()

print(f"\nSUMMARY: {len(passed)} passed, {len(failures)} failed")
if failures:
    print("FAILURES:")
    for f in failures:
        print(" -", f)
    sys.exit(1)
