"""Fictional posting format browser qualification. Astra, exact served model unavailable."""
import json, os, pathlib, socket, subprocess, time, urllib.request, zipfile
from playwright.sync_api import sync_playwright

with socket.socket() as check:
    check.settimeout(0.2)
    if check.connect_ex(("127.0.0.1",8787)) == 0:
        raise RuntimeError("Existing local test server; do not reuse")
server=subprocess.Popen(["node","scripts/serve.mjs"],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
started=time.perf_counter()
try:
    for _ in range(40):
        if server.poll() is not None:raise RuntimeError("Server exited")
        try:
            with urllib.request.urlopen("http://127.0.0.1:8787/",timeout=1) as response:
                assert "connect-src 'none'" in response.headers["Content-Security-Policy"]
                assert response.headers["Cache-Control"]=="no-store"
                break
        except OSError:time.sleep(.1)
    else:raise RuntimeError("Fixture server unavailable")
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,chromium_sandbox=True)
        try:
            ctx=browser.new_context(accept_downloads=True,viewport={"width":1100,"height":800})
            page=ctx.new_page();page.set_default_timeout(10000)
            errors=[];requests=[];downloads=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("request",lambda r:requests.append(r.url))
            page.on("download",lambda d:downloads.append(d.suggested_filename))
            page.goto("http://127.0.0.1:8787/")
            page.wait_for_load_state("load")
            page.get_by_text("The posting format is unspecified",exact=False).wait_for()
            page.locator("#sample").click()
            page.locator("#generate").click()
            assert page.locator("#postingPreview").inner_text()==page.locator("#resume").input_value()
            def select(fmt,pref="required"):
                page.locator("#postingFormatChoice").select_option(fmt)
                page.locator("#postingPreference").select_option(pref)
                page.locator("#postingEvidence").fill("Fictional posting requirement.")
                assert page.locator("#postingExport").is_disabled()
                page.locator("#savePostingFormat").click()
                assert json.loads(page.locator("#job").input_value())["submissionFormat"]["format"]==fmt
            def review():
                job=json.loads(page.locator("#job").input_value())
                job["gates"]=[{"name":"Sample eligibility","status":"pass","reason":"Fictional review"}]
                page.locator("#job").fill(json.dumps(job))
                page.locator("#generate").click()
                for field,value in [("relevance","20"),("achievements","18"),("credentials","10")]:
                    page.locator("#"+field).fill(value)
                page.locator("#extractionChecked").check();page.locator("#confidentialityReviewed").check()
                page.locator("#notes").fill("Fictional test review")
                page.locator("#evaluate").click()
                assert not page.locator("#exportDocx").is_disabled(),page.locator("#report").inner_text()
            select("docx");assert page.locator("#postingExport").is_disabled();review()
            with page.expect_download() as result:page.locator("#postingExport").click()
            assert result.value.suggested_filename=="resume-reviewed.docx"
            with zipfile.ZipFile(result.value.path()) as f:
                assert f.testzip() is None
                assert b"Fictional posting requirement" not in f.read("word/document.xml")
            select("html","accepted");assert page.locator("#postingExport").is_disabled();review()
            page.locator("#designEdition").select_option("both");assert page.locator("#postingExport").is_disabled()
            page.locator("#designEdition").select_option("light")
            with page.expect_download() as result:page.locator("#postingExport").click()
            assert result.value.suggested_filename=="reviewed-layout-light.html"
            assert "Fictional posting requirement" not in pathlib.Path(result.value.path()).read_text(encoding="utf-8")
            select("pdf");review()
            assert "No direct PDF exporter" in page.locator("#postingFormatStatus").inner_text()
            with page.expect_download() as result:page.locator("#postingExport").click()
            assert result.value.suggested_filename=="reviewed-layout-light.html"
            for fmt in ("doc","link","form"):
                select(fmt);review();assert page.locator("#postingExport").is_disabled()
            assert len(downloads)==3
            # A2: duplicate raw record keys cannot select a different format,
            # normalize during mapping, or leave a current review action ready.
            select("docx");review()
            valid=page.locator("#job").input_value()
            doc=json.loads(valid);doc.pop("submissionFormat")
            prefix=json.dumps(doc)[:-1]
            pdf='{"format":"pdf","preference":"required","evidence":"Fictional source."}'
            word='{"format":"docx","preference":"required","evidence":"Fictional source."}'
            duplicates=[
                prefix+',"submissionFormat":'+pdf+',"submissionFormat":'+word+'}',
                prefix+',"submissionFormat":{"format":"pdf","format":"docx","preference":"required","evidence":"Fictional source."}}',
                prefix+',"submissionFormat":{"format":"pdf","f\\u006frmat":"docx","preference":"required","evidence":"Fictional source."}}'
            ]
            for raw in duplicates:
                page.locator("#job").fill(raw)
                assert page.locator("#postingExport").is_disabled()
                page.locator("#map").click()
                assert page.locator("#job").input_value()==raw
                assert "Duplicate key" in page.locator("#intakeStatus").inner_text()
                page.locator("#evaluate").click()
                assert "Duplicate key" in page.locator("#status").inner_text()
                assert page.locator("#exportDocx").is_disabled()
                page.locator("#postingFormatChoice").select_option("docx")
                page.locator("#postingPreference").select_option("required")
                page.locator("#postingEvidence").fill("Fictional source.")
                page.locator("#savePostingFormat").click()
                assert page.locator("#job").input_value()==raw
                assert page.locator("#postingExport").is_disabled()
            page.locator("#job").fill(valid)
            select("docx");review();page.locator("#resume").fill(page.locator("#resume").input_value()+" Fictional edit")
            assert page.locator("#postingExport").is_disabled()
            page.locator("#postingFormatChoice").select_option("")
            page.locator("#savePostingFormat").click()
            assert "submissionFormat" not in json.loads(page.locator("#job").input_value())
            page.set_viewport_size({"width":390,"height":844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.locator("#clear").click()
            assert page.locator("#postingEvidence").input_value()=="" and page.locator("#postingExport").is_disabled()
            assert page.evaluate("localStorage.length")==0 and page.evaluate("sessionStorage.length")==0
            assert not errors,errors
            assert all(r.startswith("http://127.0.0.1:8787/") for r in requests),requests
            print(json.dumps({"status":"pass","browser":browser.version,"elapsed_ms":round((time.perf_counter()-started)*1000),"downloads":downloads,"requests":len(requests),"pageerrors":len(errors)}))
        finally:browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
