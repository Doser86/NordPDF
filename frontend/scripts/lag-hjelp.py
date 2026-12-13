#!/usr/bin/env python3
"""ViddePDF: bygger hjelpesidene (src/editor/core/generated/docsManifest*.json) fra hjelp/<språk>/*.md.
Kjør: python3 scripts/lag-hjelp.py"""
import json, os, re, sys
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HJELP = os.path.join(ROT, "hjelp"); UT = os.path.join(ROT, "src/editor/core/generated")
nav_alle = json.load(open(os.path.join(HJELP, "nav.json"), encoding="utf-8"))
for sprak, fil in (("en", "docsManifest.json"), ("nb", "docsManifest.nb.json")):
    nav, docs = [], {}
    for seksjon in nav_alle[sprak]:
        items = []
        for doc_id in seksjon["items"]:
            tekst = open(os.path.join(HJELP, sprak, f"{doc_id}.md"), encoding="utf-8").read()
            m = re.match(r"^---\n(.*?)\n---\n(.*)$", tekst, re.S)
            if not m: sys.exit(f"mangler frontmatter: {sprak}/{doc_id}.md")
            fm = dict(re.findall(r"^(\w+):\s*(.*)$", m.group(1), re.M))
            docs[doc_id] = {"id": doc_id, "title": fm["title"], "description": fm.get("description", ""), "section": seksjon["id"],
                            "markdown": m.group(2).strip() + "\n", "sourcePath": f"hjelp/{sprak}/{doc_id}.md", "editUrl": ""}
            items.append({"id": doc_id, "label": fm["title"]})
        nav.append({"id": seksjon["id"], "label": seksjon["label"], "icon": seksjon["icon"], "items": items})
    for d in docs.values():
        for lenke in re.findall(r"\]\(doc:([^)]+)\)", d["markdown"]):
            if lenke not in docs: sys.exit(f"død lenke doc:{lenke} i {sprak}/{d['id']}")
    json.dump({"source": {"repo": "ViddePDF", "ref": "", "root": "hjelp"}, "nav": nav, "docs": docs},
              open(os.path.join(UT, fil), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"ok: {fil} – {len(docs)} sider ({sprak})")
