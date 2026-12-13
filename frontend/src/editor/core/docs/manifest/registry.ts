/**
 * Runtime accessors over the generated docs manifest. This is the only module
 * that imports the (large) JSON, so lazy-loading the docs view keeps it in its
 * own chunk. Regenerate the JSON with `npm run docs:sync`.
 */
// Imported as a raw string (not a JSON module) so tsc doesn't infer a ~half-MB
// literal type; parsed once here into the typed manifest.
import manifestEnRaw from "@editor/generated/docsManifest.json?raw";
import manifestNbRaw from "@editor/generated/docsManifest.nb.json?raw";
import i18n from "i18next";
import type {
  DocEntry,
  DocsManifest,
  DocsNavSection,
} from "@editor/docs/manifest/transform";

// ViddePDF: own help pages in Norwegian and English (hjelp/, built by scripts/lag-hjelp.py)
const manifests = {
  en: JSON.parse(manifestEnRaw) as DocsManifest,
  nb: JSON.parse(manifestNbRaw) as DocsManifest,
};
const manifest = new Proxy({} as DocsManifest, {
  get: (_t, key) => {
    const lang = (i18n.resolvedLanguage ?? i18n.language ?? "").toLowerCase();
    const m = /^(no|nb|nn)/.test(lang) ? manifests.nb : manifests.en;
    return m[key as keyof DocsManifest];
  },
});

/** The auto-sorted nav tree (sections → items). */
export function loadDocsNav(): DocsNavSection[] {
  return manifest.nav;
}

/** A single doc by id, or undefined if it isn't in the manifest. */
export function loadDoc(id: string): DocEntry | undefined {
  return manifest.docs[id];
}

/** Every doc, for building the search index. */
export function allDocs(): DocEntry[] {
  return Object.values(manifest.docs);
}

/** The first doc id (first item of the first section) — the default landing. */
export function firstDocId(): string | undefined {
  return manifest.nav[0]?.items[0]?.id;
}
