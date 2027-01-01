"""Keep existing articles and newly rendered breakdowns on supported routes."""
import re
import unittest
from urllib.parse import parse_qs, urlsplit

import update_indexes as indexes


class ReaderTests(unittest.TestCase):
    def check_links(self, text, lang, slug):
        home = "/zh" if lang == "zh-CN" else "/"
        targets = {
            "tool_attribution": home,
            "transcript_cta": home,
            "transcript_full": "/plaza/" + slug,
            "video_info": home,
            "footer_cta": "/viral-breakdown",
        }
        for url in re.findall(r"\]\((https://toktranscript\.com/[^)\s]*)\)", text):
            parsed = urlsplit(url)
            query = parse_qs(parsed.query)
            self.assertEqual(query.get("utm_source"), ["github"])
            self.assertEqual(query.get("utm_medium"), ["breakdown"])
            self.assertEqual(query.get("utm_content"), [lang])
            campaign, = query["utm_campaign"]
            self.assertIn(campaign, targets)
            self.assertEqual(parsed.path, targets.pop(campaign))
        self.assertFalse(targets)

    def test_catalog(self):
        for item in indexes._collect():
            with self.subTest(page=item["path"]):
                self.check_links(item["path"].read_text(encoding="utf-8"),
                                 item["lang"], item["slug"])

    def test_template(self):
        env = indexes.Environment(loader=indexes.FileSystemLoader(indexes.TEMPLATE_DIR))
        template = env.get_template("breakdown.md.j2")
        for lang in ("en", "zh-CN"):
            for preview in ("An excerpt", "_(transcript not available)_"):
                text = template.render(lang=lang, slug="example", transcript_first_60_percent=preview,
                                       tool_anchor_footer="Tool", tool_anchor_attribution="Credit")
                self.check_links(text, lang, "example")
                self.assertIn(preview, text)
                self.assertEqual("60%" in text, preview == "An excerpt")
                self.assertEqual("粘贴 TikTok" in text, lang == "zh-CN")

