import http.server
import os
import threading
import unittest
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options

ROOT = Path(__file__).resolve().parents[1]


class SiteSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.chdir(ROOT)
        cls.server = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), http.server.SimpleHTTPRequestHandler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        options = Options()
        options.add_argument("--headless=new")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--window-size=1280,900")
        self.driver = webdriver.Chrome(options=options)
        self.driver.get("http://127.0.0.1:8765/")

    def tearDown(self):
        self.driver.quit()

    def test_primary_content_and_source_disclosures(self):
        self.assertIn("Bimbo Adekanmbi", self.driver.title)
        self.assertTrue(self.driver.find_element(By.ID, "profile").is_displayed())
        self.assertTrue(self.driver.find_element(By.ID, "priorities").is_displayed())
        self.assertTrue(self.driver.find_element(By.ID, "updates").is_displayed())
        self.assertTrue(self.driver.find_element(By.ID, "monitor").is_displayed())
        page_text = self.driver.find_element(By.TAG_NAME, "body").text
        self.assertIn("AGGREGATE ONLY", page_text)
        self.assertIn("No voter profiles", page_text)
        self.assertIn("not an official campaign website", page_text.lower())

    def test_theme_toggle_updates_document_theme(self):
        self.driver.find_element(By.ID, "theme-toggle").click()
        self.assertEqual("dark", self.driver.find_element(By.TAG_NAME, "html").get_attribute("data-theme"))
        self.assertEqual("dark", self.driver.execute_script("return localStorage.getItem('bimbo-theme')"))

    def test_mobile_navigation_and_no_horizontal_overflow(self):
        self.driver.set_window_size(390, 844)
        self.driver.find_element(By.ID, "menu-toggle").click()
        nav = self.driver.find_element(By.CSS_SELECTOR, ".desktop-nav")
        self.assertIn("mobile-open", nav.get_attribute("class"))
        self.driver.find_element(By.CSS_SELECTOR, ".desktop-nav a").click()
        self.assertNotIn("mobile-open", nav.get_attribute("class"))
        overflow = self.driver.execute_script("return document.documentElement.scrollWidth - document.documentElement.clientWidth")
        self.assertLessEqual(overflow, 1, "mobile layout has horizontal overflow")


if __name__ == "__main__":
    unittest.main(verbosity=2)
