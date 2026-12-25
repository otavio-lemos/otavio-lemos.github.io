from pathlib import Path
from html.parser import HTMLParser
import unittest


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.fragment_links = []
        self.sections = []
        self.section_text = {}
        self.current_section = None
        self.forms = 0
        self.telephone_links = 0
        self.external_scripts = []
        self.buttons = []
        self.live_regions = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        element_id = attributes.get("id")
        if element_id:
            self.ids.add(element_id)
        if tag == "section" and element_id:
            self.sections.append(element_id)
            self.section_text[element_id] = []
            self.current_section = element_id
        if tag == "a":
            href = attributes.get("href", "")
            if href.startswith("#"):
                self.fragment_links.append(href[1:])
            if href.startswith("tel:"):
                self.telephone_links += 1
        if tag == "form":
            self.forms += 1
        if tag == "button":
            self.buttons.append(attributes)
        if attributes.get("aria-live"):
            self.live_regions.append(attributes.get("aria-live"))
        if tag == "script":
            source = attributes.get("src", "")
            if source.startswith(("http:", "https:")):
                self.external_scripts.append(source)

    def handle_endtag(self, tag):
        if tag == "section":
            self.current_section = None

    def handle_data(self, data):
        if self.current_section:
            self.section_text[self.current_section].append(data)


class SiteContentTests(unittest.TestCase):
    def setUp(self):
        self.homepage = Path(__file__).resolve().parents[1] / "index.html"
        if self.homepage.is_file():
            self.html = self.homepage.read_text(encoding="utf-8")
            self.parser = SiteParser()
            self.parser.feed(self.html)

    def test_homepage_exists(self):
        self.assertTrue(self.homepage.is_file(), "GitHub Pages homepage is missing")

    def test_navigation_fragments_resolve(self):
        self.assertTrue(self.homepage.is_file())
        self.assertTrue(self.parser.fragment_links)
        self.assertTrue(set(self.parser.fragment_links).issubset(self.parser.ids))

    def test_proposal_precedes_profile(self):
        self.assertTrue(self.homepage.is_file())
        self.assertLess(self.parser.sections.index("proposta"), self.parser.sections.index("perfil"))

    def test_demo_discloses_that_it_is_illustrative(self):
        self.assertTrue(self.homepage.is_file())
        demo = " ".join(self.parser.section_text["demonstracao"]).casefold()
        self.assertIn("exemplo ilustrativo", demo)
        self.assertIn("sem integração real", demo)

    def test_page_does_not_collect_data_or_publish_phone_links(self):
        self.assertTrue(self.homepage.is_file())
        self.assertEqual(self.parser.forms, 0)
        self.assertEqual(self.parser.telephone_links, 0)
        self.assertEqual(self.parser.external_scripts, [])

    def test_flow_has_native_button_controls_and_live_status(self):
        self.assertTrue(self.homepage.is_file())
        self.assertTrue(any("data-flow-start" in button for button in self.parser.buttons))
        self.assertTrue(any("data-flow-reset" in button for button in self.parser.buttons))
        self.assertIn("polite", self.parser.live_regions)


if __name__ == "__main__":
    unittest.main()
