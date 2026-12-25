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
        self.current_branch = None
        self.forms = 0
        self.form_attributes = []
        self.form_controls = []
        self.form_labels = []
        self.telephone_links = 0
        self.mailto_links = 0
        self.external_scripts = []
        self.buttons = []
        self.live_regions = []
        self.page_text = []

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
                "controls": set(),
                "decision_count": 0,
                "branches": [],
            }
            self.scenarios.append(self.current_scenario)
            self.sectors[self.current_sector].append(self.current_scenario)
        if self.current_scenario:
            if "data-flow-decision" in attributes:
                self.current_scenario["decision_count"] += 1
            if "data-flow-branch" in attributes:
                self.current_branch = {
                    "outcome": attributes.get("data-flow-outcome"),
                    "text": [],
                }
                self.current_scenario["branches"].append(self.current_branch)
            if "data-flow-controls" in attributes:
                self.current_scenario["controls"].add("data-flow-controls")
            if tag == "button":
                for name in ("data-flow-start", "data-flow-reset"):
                    if name in attributes:
                        self.current_scenario["controls"].add(name)
            if "data-flow-status" in attributes and attributes.get("aria-live") == "polite":
                self.current_scenario["controls"].add("live-status")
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
            if href.startswith("mailto:"):
                self.mailto_links += 1
        if tag == "form":
            self.forms += 1
            self.form_attributes.append(attributes)
        if tag in ("input", "textarea"):
            self.form_controls.append(attributes)
        if tag == "label" and attributes.get("for"):
            self.form_labels.append(attributes["for"])
        if tag == "button":
            self.buttons.append(attributes)
        if attributes.get("aria-live"):
            self.live_regions.append(attributes.get("aria-live"))
        if tag == "script":
            source = attributes.get("src", "")
            if source.startswith(("http:", "https:")):
                self.external_scripts.append(source)

    def handle_endtag(self, tag):
        if tag == "div" and self.current_branch:
            self.current_branch = None
        if tag == "li":
            self.current_event = None
        if tag == "details" and self.current_scenario:
            self.current_scenario = None
        if tag == "section":
            self.current_section = self.section_stack.pop()
            self.current_sector = self.sector_stack.pop()

    def handle_data(self, data):
        self.page_text.append(data)
        if self.current_section:
            self.section_text[self.current_section].append(data)
        if self.current_scenario:
            self.current_scenario["text"].append(data)
        if self.current_branch:
            self.current_branch["text"].append(data)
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

    def test_profile_uses_requested_name_and_resume_summary(self):
        profile = " ".join(self.parser.section_text["perfil"]).casefold()
        self.assertIn("sou otavo lemos", profile)
        self.assertIn(
            "mais de 20 anos arquitetando infraestrutura, plataformas escaláveis e soluções corporativas",
            profile,
        )
        self.assertIn(
            "mba em ia para negócios, com atuação prática na arquitetura e integração de soluções com ia generativa e agêntica",
            profile,
        )
        self.assertIn(
            "liderança técnica consolidada, traduzindo roadmaps complexos em estratégias de negócio",
            profile,
        )

    def test_contact_form_opens_email_draft_with_labeled_required_fields(self):
        self.assertEqual(self.parser.forms, 1)
        form = self.parser.form_attributes[0]
        self.assertTrue(form.get("action", "").startswith("mailto:"))
        self.assertEqual(form.get("method"), "post")

        fields = {field.get("name"): field for field in self.parser.form_controls}
        self.assertEqual(set(fields), {"name", "email", "message"})
        self.assertEqual(fields["email"].get("type"), "email")
        self.assertTrue(all("required" in field for field in fields.values()))
        self.assertEqual({field["id"] for field in fields.values()}, set(self.parser.form_labels))

    def test_owner_email_is_not_visible_or_linked_on_the_page(self):
        page_text = " ".join(self.parser.page_text).casefold()
        self.assertNotIn("email-removido", page_text)
        self.assertEqual(self.parser.mailto_links, 0)
        self.assertEqual(self.parser.telephone_links, 0)

    def test_profile_highlight_uses_projects_instead_of_employer_names(self):
        profile = " ".join(self.parser.section_text["perfil"]).casefold()
        self.assertIn("projetos", profile)
        for project in (
            "migração para cloud híbrida",
            "automação de gestão em cloud",
            "pipelines devops/docker",
        ):
            self.assertIn(project, profile)
        for employer in ("empresa", "empresa", "empresa"):
            self.assertNotIn(employer, profile)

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

    def test_each_journey_has_its_own_playback_controls(self):
        for scenario in self.parser.scenarios:
            self.assertEqual(
                scenario["controls"],
                {
                    "data-flow-controls",
                    "data-flow-start",
                    "data-flow-reset",
                    "live-status",
                },
                scenario["id"],
            )

    def test_each_journey_has_complete_decision_outcomes_and_a_closed_main_path(self):
        allowed_outcomes = {"resolved", "deferred", "handoff"}

        for scenario in self.parser.scenarios:
            self.assertEqual(scenario["decision_count"], 1, scenario["id"])
            self.assertEqual(len(scenario["branches"]), 2, scenario["id"])
            outcomes = {branch["outcome"] for branch in scenario["branches"]}
            self.assertEqual(len(outcomes), 2, scenario["id"])
            self.assertTrue(outcomes <= allowed_outcomes, scenario["id"])
            self.assertTrue(outcomes & {"resolved", "handoff"}, scenario["id"])

            for branch in scenario["branches"]:
                text = " ".join(branch["text"]).upper()
                for label in ("ATENDIMENTO:", "CLIENTE:", "DESFECHO:"):
                    self.assertIn(label, text, scenario["id"])
                self.assertFalse(text.rstrip().endswith("?"), scenario["id"])

            final_event = scenario["events"][-1]
            self.assertEqual(final_event["role"], "service", scenario["id"])
            final_text = " ".join(final_event["text"]).strip()
            self.assertNotIn("?", final_text, scenario["id"])
            self.assertTrue(
                any(
                    outcome in final_text.casefold()
                    for outcome in (
                        "confirmad",
                        "validada",
                        "liberado",
                        "protocolo",
                        "registrada",
                        "salva",
                        "encerrado",
                        "aplicou",
                        "agendada",
                    )
                ),
                scenario["id"],
            )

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
        event_text = [" ".join(event["text"]).casefold() for event in scenario["events"]]
        pending_index = next(
            (index for index, event in enumerate(event_text) if "em processamento" in event),
            None,
        )
        ready_index = next(
            (
                index
                for index, event in enumerate(scenario["events"])
                if event["role"] == "system"
                and "status" in event_text[index]
                and "liberado" in event_text[index]
                and "atualização posterior" in event_text[index]
            ),
            None,
        )
        email_confirmation_index = next(
            (
                index
                for index, event in enumerate(scenario["events"])
                if event["role"] == "customer"
                and "cadastro" in event_text[index]
                and "e-mail" in event_text[index]
                and "confirm" in event_text[index]
            ),
            None,
        )
        consent_index = next(
            (
                index
                for index, event in enumerate(scenario["events"])
                if event["role"] == "customer" and "autoriz" in event_text[index]
            ),
            None,
        )
        notice_index = next(
            (
                index
                for index, event in enumerate(scenario["events"])
                if event["role"] == "system"
                and "aviso" in event_text[index]
                and "e-mail" in event_text[index]
                and "envia" in event_text[index]
                and "atualização posterior" in event_text[index]
            ),
            None,
        )

        self.assertIsNotNone(pending_index)
        self.assertIsNotNone(ready_index)
        self.assertIsNotNone(email_confirmation_index)
        self.assertIsNotNone(consent_index)
        self.assertIsNotNone(notice_index)
        self.assertLess(pending_index, ready_index)
        self.assertLess(email_confirmation_index, consent_index)
        self.assertLess(consent_index, notice_index)
        self.assertIn("previsão", content)
        self.assertIn("cadastro", content)
        self.assertRegex(content, r"e-?mail")
        self.assertIn("link seguro", content)
        self.assertIn("não é incluído", event_text[ready_index])

    def test_contact_form_does_not_use_external_scripts(self):
        self.assertTrue(self.homepage.is_file())
        self.assertEqual(self.parser.external_scripts, [])

    def test_flow_has_native_button_controls_and_live_status(self):
        self.assertTrue(self.homepage.is_file())
        self.assertTrue(any("data-flow-start" in button for button in self.parser.buttons))
        self.assertTrue(any("data-flow-reset" in button for button in self.parser.buttons))
        self.assertIn("polite", self.parser.live_regions)


if __name__ == "__main__":
    unittest.main()
