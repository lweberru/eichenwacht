"""Run against the real CPU model before switching releases."""
import unittest

import numpy as np

from worker import config, context_ids, english_voice, pcm, render, sentences, speak, thorsten_voice, voice


class VoiceTests(unittest.TestCase):
    def test_new_languages(self):
        for slot in (0, 124):
            self.assertGreater(len(speak(slot, "Bienvenue à Lichtfurt. Approche, voyageur !", "fr")), 6000)
        for slot in (0, 1):
            self.assertGreater(len(speak(slot, "Acércate, viajero. Las campanas nos llaman.", "es", slot)), 6000)

    def test_english_greeting_and_return_to_german(self):
        german = list(sentences("Gute Reise."))
        en = english_voice()
        self.assertEqual(list(sentences("[[Hello]]", en)), list(sentences("Hello", en)))
        self.assertGreater(len(speak(22, "Come closer.", "en")), 2400)
        self.assertGreater(len(speak(0, "Welcome! The bells of Lichtfurt are calling us home.", "en")), 10000)
        self.assertEqual(list(sentences("Gute Reise.")), german)

    def test_german_story_roles(self):
        model = thorsten_voice()
        self.assertEqual(list(sentences("[[Danke]]", model)), list(sentences("Danke", model)))
        self.assertGreater(len(speak(22, "Mira schickt dich zum Stillen Hirsch.", profile="thorsten")), 8000)
        self.assertGreater(len(speak(21, "Komm näher. Ich bin Tharion.", profile="thorsten")), 6000)
        self.assertGreater(len(speak(28, "Bring Tilo den Löffel zurück.", profile="mira")), 6000)

    def test_short_greeting_has_silent_context_and_audible_words(self):
        greeting, = sentences("Komm näher.")
        self.assertGreater(context_ids, len(voice.phonemes_to_ids(greeting)))
        audio = render(7, greeting)
        self.assertTrue(0.25 < len(audio) / config.sample_rate < 2.8)
        wave = np.frombuffer(pcm(audio), dtype=np.int16)
        self.assertGreater(np.max(np.abs(wave)), 3000)
        self.assertEqual((wave[0], wave[-1]), (0, 0))

    def test_mixed_dialogue(self):
        line = "Leise! Ich habe unter dem großen Baum am alten Stadttor ein versiegeltes Buch gefunden."
        short, long = sentences(line)
        self.assertLess(len(short), 75)
        self.assertGreaterEqual(len(long), 75)
        self.assertGreater(len(speak(19, line)), 10000)

    def test_chat_cannot_supply_phoneme_ids(self):
        self.assertEqual(list(sentences("[[Danke]]")), list(sentences("Danke")))
        self.assertEqual(list(sentences("...")), [])

    def test_long_lines_preserve_word_order(self):
        text = "Hinter dem Fluss und vor dem Wald " * 9
        parts = list(sentences(text))
        self.assertGreater(len(parts), 1)
        self.assertEqual(" ".join("".join(p) for p in parts), "".join(voice.phonemize(text)[0]))


if __name__ == "__main__":
    unittest.main(argv=["check.py"])
