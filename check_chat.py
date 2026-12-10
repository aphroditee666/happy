from playwright.sync_api import sync_playwright
import sys, io, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto("http://localhost:8082/", wait_until="networkidle", timeout=90000)
    page.wait_for_timeout(6000)

    body = page.inner_text("body")
    print("===== HOME BODY (first 1200) =====")
    print(body[:1200])
    print("=====")

    # Check for machines / sessions / new session button
    print("[CHECK] 'No sessions yet':", 'No sessions yet' in body)
    print("[CHECK] 'Install and run Happy':", 'Install and run Happy' in body)
    print("[CHECK] 新建会话:", '新建会话' in body)

    # Check settings -> provider status again quickly
    page.get_by_text("设置", exact=True).first.click(timeout=15000)
    page.wait_for_timeout(2500)
    body2 = page.inner_text("body")
    print("[CHECK] provider enabled in settings:", '已启用' in body2)

    context.close()
    browser.close()
print("DONE")