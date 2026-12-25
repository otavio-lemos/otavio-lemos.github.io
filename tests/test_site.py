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
        self.section_stack = []
        self.current_sector = None
        self.sector_stack = []
        self.sectors = {}
        self.scenarios = []
        self.current_scenario = None
        self.current_event = None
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
        if tag == "section":
            self.section_stack.append(self.current_section)
            self.sector_stack.append(self.current_sector)
            if element_id:
                self.sections.append(element_id)
                self.section_text[element_id] = []
                self.current_section = element_id
            sector = attributes.get("data-sector")
            if sector:
                self.current_sector = sector
                self.sectors[sector] = []
        if tag == "details" and "data-flow-demo" in attributes:
            self.current_scenario = {
                "id": attributes.get("id"),
                "sector": self.current_sector,
                "events": [],
                "text": [],
            }
            self.scenarios.append(self.current_scenario)
            self.sectors[self.current_sector].append(self.current_scenario)
        if tag == "li" and "data-flow-step" in attributes and self.current_scenario:
            self.current_event = {
                "role": attributes.get("data-role"),
                "text": [],
            }
            self.current_scenario["events"].append(self.current_event)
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
        if tag == "li":
            self.current_event = None
        if tag == "details" and self.current_scenario:
            self.current_scenario = None
        if tag == "section":
            self.current_section = self.section_stack.pop()
            self.current_sector = self.sector_stack.pop()

    def handle_data(self, data):
        if self.current_section:
            self.section_text[self.current_section].append(data)
        if self.current_scenario:
            self.current_scenario["text"].append(data)
        if self.current_event:
            self.current_event["text"].append(data)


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
        self.assertIn("os 12 cenários são fictícios", demo)
        self.assertIn("nenhum whatsapp", demo)
        self.assertIn("não são um ranking de reclamações", demo)

    def test_demo_contains_twelve_complete_ordered_scenarios(self):
        self.assertEqual(
            set(self.parser.sectors),
            {"clinic", "auto-parts", "supermarket"},
        )
        self.assertEqual(
            {sector: len(scenarios) for sector, scenarios in self.parser.sectors.items()},
            {"clinic": 4, "auto-parts": 4, "supermarket": 4},
        )
        self.assertEqual(len(self.parser.scenarios), 12)
        self.assertEqual(len({scenario["id"] for scenario in self.parser.scenarios}), 12)

        for scenario in self.parser.scenarios:
            roles = [event["role"] for event in scenario["events"]]
            self.assertGreaterEqual(len(roles), 6, scenario["id"])
            self.assertEqual(roles[0], "customer", scenario["id"])
            self.assertIn("customer", roles, scenario["id"])
            self.assertIn("service", roles, scenario["id"])
            self.assertIn("system", roles, scenario["id"])

    def test_exam_status_scenario_validates_registered_email_before_notice(self):
        scenario = next(
            (
                item
                for item in self.parser.scenarios
                if item["id"] == "clinic-exam-status"
            ),
            None,
        )
        self.assertIsNotNone(scenario)
        content = " ".join(scenario["text"]).casefold()
        self.assertIn("cadastro", content)
        self.assertRegex(content, r"e-?mail")
        self.assertRegex(content, r"confirma|autoriza")
        self.assertIn("link seguro", content)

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
