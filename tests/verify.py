import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "index.html",
    "vercel.json",
    "css/editor.css",
    "css/print-templates.css",
    "js/templates.js",
    "js/storage.js",
    "js/app.js",
    "README.md",
    "LICENSE",
    ".gitignore",
]

FORBIDDEN_PATTERNS = [
    r"\.innerHTML\b",
    r"\.outerHTML\b",
    r"\.insertAdjacentHTML\b",
    r"\beval\s*\(",
    r"new\s+Function\s*\(",
    r"document\.write\s*\(",
    r"javascript:",
    r"http://",
]


def check_files_exist():
    for rel in REQUIRED_FILES:
        assert (ROOT / rel).is_file(), f"Arquivo ausente: {rel}"


def check_vercel_headers():
    data = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    keys = {h["key"] for h in data["headers"][0]["headers"]}
    for expected in [
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "Cross-Origin-Opener-Policy",
        "Cross-Origin-Resource-Policy",
    ]:
        assert expected in keys, f"Header ausente: {expected}"


def check_html_csp_and_refs():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert not re.search(r"<script(?![^>]*\bsrc=)[^>]*>", html, re.I), "Script inline encontrado"
    assert not re.search(r"\bon[a-z]+\s*=", html, re.I), "Handler inline encontrado"
    for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
        assert (ROOT / ref).is_file(), f"Referencia quebrada: {ref}"


def check_security_patterns():
    for path in ROOT.rglob("*"):
        if path.suffix in {".html", ".js", ".css"}:
            text = path.read_text(encoding="utf-8")
            for pat in FORBIDDEN_PATTERNS:
                assert not re.search(pat, text), f"Padrao proibido {pat} em {path.name}"


def check_print_and_page_rules():
    css = (ROOT / "css/print-templates.css").read_text(encoding="utf-8")
    assert "@media print" in css, "@media print ausente"
    assert "@page" in css and "size: A4" in css, "@page A4 ausente"


def check_three_templates():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'value="classic"' in html and 'value="modern"' in html and 'value="compact"' in html, "3 modelos ausentes"


def check_quality_checklist():
    app = (ROOT / "js/app.js").read_text(encoding="utf-8")
    assert "ACTION_VERBS" in app and "renderChecklist" in app, "Checklist de qualidade ausente"


def check_section_reordering():
    app = (ROOT / "js/app.js").read_text(encoding="utf-8")
    assert "renderSectionOrder" in app, "Reordenacao de secoes ausente"


def check_backup_import_limit():
    storage = (ROOT / "js/storage.js").read_text(encoding="utf-8")
    assert "MAX_IMPORT_BYTES" in storage, "Limite de importacao JSON ausente"


def check_readme_no_emoji():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "vercel.json" in readme, "README deve mencionar vercel.json"
    assert not re.search(r"[\U0001F300-\U0001FAFF]", readme), "Emoji encontrado no README"


def check_no_todo_markers():
    for path in ROOT.rglob("*"):
        if path.suffix in {".html", ".js", ".css", ".md"}:
            text = path.read_text(encoding="utf-8")
            assert not re.search(r"\b(TODO|FIXME|XXX)\b", text), f"Marcador pendente em {path.name}"


def check_license_and_gitignore():
    lic = (ROOT / "LICENSE").read_text(encoding="utf-8")
    assert "MIT License" in lic and "2026 Carlos" in lic, "LICENSE invalida"
    gi = (ROOT / ".gitignore").read_text(encoding="utf-8")
    assert "__pycache__/" in gi, ".gitignore incompleto"


CHECKS = [
    check_files_exist,
    check_vercel_headers,
    check_html_csp_and_refs,
    check_security_patterns,
    check_print_and_page_rules,
    check_three_templates,
    check_quality_checklist,
    check_section_reordering,
    check_backup_import_limit,
    check_readme_no_emoji,
    check_no_todo_markers,
    check_license_and_gitignore,
]


def main():
    for fn in CHECKS:
        fn()
        print(f"OK: {fn.__name__}")
    print(f"\n{len(CHECKS)} verificacoes aprovadas.")


if __name__ == "__main__":
    main()
