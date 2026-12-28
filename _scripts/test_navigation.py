"""Check the public reading paths after the daily rebuild."""

import re
import unittest
from pathlib import Path

import update_indexes as indexes


class NavigationTests(unittest.TestCase):
    def test_repository_links_resolve(self):
        root = indexes.ROOT
        pages = list(root.glob("README*.md"))
        for folder in ("by-pattern", "by-niche", "breakdowns"):
            pages.extend((root / folder).rglob("*.md"))
        for page in pages:
            text = page.read_text(encoding="utf-8")
            for target in re.findall(r"\]\(((?:\.\.?/)*[^():\n]+\.md)\)", text):
                path = (page.parent / target).resolve()
                self.assertTrue(path.is_relative_to(root) and path.is_file(), f"{page}: {target}")

    def test_browse_menu_returns_to_matching_language(self):
        items = indexes._collect()
        self.assertTrue(items)
        for item in items:
            text = item["path"].read_text(encoding="utf-8")
            menu = text.rpartition("\n## Browse More\n")[2].partition("\n## Video Info\n")[0]
            lang = item["lang"]
            self.assertIn(f"](../../../by-niche/{lang}/{item['niche_slug']}.md)", menu)
            if item["hook_pattern_slug"]:
                self.assertIn(f"](../../../by-pattern/{lang}/hook-{item['hook_pattern_slug']}.md)", menu)
        for folder in (indexes.BY_NICHE_DIR, indexes.BY_PATTERN_DIR):
            for page in folder.glob("*/*.md"):
                home = "README.zh-CN.md" if page.parent.name == "zh-CN" else "README.md"
                self.assertIn(f"](../../{home})", page.read_text(encoding="utf-8"), str(page))

    def test_latest_uses_date_even_when_an_older_video_has_more_views(self):
        def item(date, views):
            return dict(title=date, posted_date=date, views=views, views_formatted=str(views),
                        path=indexes.ROOT / "breakdowns" / (date + ".md"))
        block = indexes._build_latest_block([item("2026-06-01", 200), item("2026-12-01", 10)])
        self.assertLess(block.index("2026-12-01"), block.index("2026-06-01"))

    def test_new_breakdowns_share_the_archive_navigation(self):
        import generate_breakdown as generator
        from jinja2 import Environment, FileSystemLoader
        env = Environment(loader=FileSystemLoader(indexes.TEMPLATE_DIR))
        for lang in ("en", "zh-CN"):
            text = generator._render(env, generator._FIXTURE[0], lang, "Example", False, "en", ["en", "zh-CN"])
            self.assertIn(f"](../../../by-niche/{lang}/marketing.md)", text)
            self.assertIn(f"](../../../by-pattern/{lang}/hook-curiosity-gap.md)", text)
