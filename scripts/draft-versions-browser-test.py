"""Fictional local browser qualification; requires sandboxed Chromium."""
import json, os, pathlib, socket, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
with socket.socket() as check:
    check.settimeout(0.2)
    if check.connect_ex(("127.0.0.1",8787)) == 0:
        raise RuntimeError("Existing local test server; do not reuse")
server=subprocess.Popen(["node","scripts/serve.mjs"],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
try:
    for i in range(40):
        if server.poll() is not None:raise RuntimeError("Server exited")
        try:
            with urllib.request.urlopen("http://127.0.0.1:8787/draft-versions.html",timeout=1) as response:
                assert "connect-src 'none'" in response.headers["Content-Security-Policy"]
                assert response.headers["Cache-Control"]=="no-store"
                break
        except OSError:time.sleep(.1)
    else:raise RuntimeError("Fixture server unavailable")
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,chromium_sandbox=True)
        context=browser.new_context(accept_downloads=True,viewport={"width":1100,"height":800})
        page=context.new_page();errors=[];requests=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("request",lambda req:requests.append(req.url))
        page.on("dialog",lambda dialog:dialog.accept())
        page.goto("http://127.0.0.1:8787/design-catalog.html")
        page.get_by_role("link",name="Draft versions").click()
        page.wait_for_load_state("load")
        page.locator("#kind option").first.wait_for(state="attached")
        page.locator("#sample").click()
        page.get_by_text("Fictional draft loaded.",exact=True).wait_for()
        assert page.locator("#sections article").count()==2
        page.locator("#label").fill("Original")
        page.locator("#save").click()
        page.get_by_text("Version saved in this session.",exact=True).wait_for()
        page.locator("#sections textarea").first.fill("<script>Fictional marker</script>")
        assert "Fictional marker" in page.locator("#preview").inner_text()
        assert page.locator("#preview script").count()==0
        assert "text" in page.locator("#changes").inner_text()
        page.locator("#sections input[type=checkbox]").first.uncheck()
        assert "Fictional marker" not in page.locator("#preview").inner_text()
        with page.expect_download() as result:page.locator("#backup").click()
        backup=result.value.path()
        data=json.loads(pathlib.Path(backup).read_text())
        assert data["document"]["sections"][0]["text"]=="<script>Fictional marker</script>"
        assert data["versions"][0]["label"]=="Original"
        page.locator("#restore").click()
        assert "Fictional systems specialist" in page.locator("#preview").inner_text()
        page.locator("#import").set_input_files(str(backup));page.locator("#load").click()
        page.get_by_text("Private draft backup restored",exact=False).wait_for()
        assert "Private draft backup restored" in page.locator("#status").inner_text()
        assert "Fictional marker" not in page.locator("#preview").inner_text()
        page.locator("#sections input[type=checkbox]").first.check()
        assert "Fictional marker" in page.locator("#preview").inner_text()
        assert page.evaluate("localStorage.length")==0 and page.evaluate("sessionStorage.length")==0
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator("#clear").click()
        assert page.locator("#sections article").count()==0
        assert not errors,errors
        assert all(url.startswith("http://127.0.0.1:8787/") for url in requests),requests
        browser.close()
    print("PASS fictional local navigation, session versions, hidden preview, literal markup, backup restore, clear, mobile width, no external requests or storage")
finally:
    server.terminate()
    server.wait(timeout=5)
