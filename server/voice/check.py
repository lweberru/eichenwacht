"""Run against the real CPU model before switching releases."""
import unittest

import numpy as np

from worker import config, context_ids, pcm, render, sentences, speak, voice


class VoiceTests(unittest.TestCase):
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
