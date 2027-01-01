#!/usr/bin/env python3
"""A second opinion on a recording: Whisper (speech recognition, on this machine, free) listens to it.

    hear(x, lang)          what it understands
    language(x)            {"de": 0.98, "en": 0.01, …}: how German / French it sounds
    align(x, text, lang)   where each word of the text starts and ends

It found by itself the words the learner flagged ("Religion": heard as Russian; "streng": half English).
Needs  pip install faster-whisper  and a model folder in WHISPER_DIR (large-v3-turbo, int8).
"""
import os
import re
import wave

SR = 16000


def read(path):
    import numpy as np
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, w.getframerate()


def write(path, x, sr):
    import numpy as np
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def to16k(x, sr):
    import numpy as np
    if sr == SR:
        return x
    k = np.sinc(np.arange(-24, 25) * SR / sr) * np.hamming(49)      # low-pass, then pick
    y = np.convolve(x, k / k.sum(), "same")
    return np.interp(np.arange(0, len(y), sr / SR), np.arange(len(y)), y).astype(np.float32)


class Ear:
    def __init__(self, threads=4):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(os.environ["WHISPER_DIR"], device="cpu", compute_type="int8", cpu_threads=threads)

    def hear(self, x, lang, words=False):
        seg, _ = self.m.transcribe(x, language=lang, beam_size=1, temperature=0, condition_on_previous_text=False,
                                   without_timestamps=not words, word_timestamps=words)
        seg = list(seg)
        return ([w for s in seg for w in s.words] if words else " ".join(s.text.strip() for s in seg))

    def language(self, x):
        import numpy as np
        from faster_whisper.audio import pad_or_trim
        enc = self.m.encode(pad_or_trim(self.m.feature_extractor(np.pad(x, (0, SR))), 3000))
        return {k.strip("<|>"): p for k, p in self.m.model.detect_language(enc)[0]}

    def encode(self, x):
        from faster_whisper.audio import pad_or_trim
        f = self.m.feature_extractor(x)
        return self.m.encode(pad_or_trim(f, 3000)), min(f.shape[-1], 3000)

    def align(self, x, text, lang, enc=None):
        """[(start, end) or None] for each text.split() word (None: a sign on its own). 30 s at most."""
        from faster_whisper.tokenizer import Tokenizer
        tk = Tokenizer(self.m.hf_tokenizer, True, task="transcribe", language=lang)
        ws = text.split()
        toks, owner = [], []
        for i, w in enumerate(ws):
            if not re.search(r"\w", w):
                continue
            t = tk.encode(" " + w)
            toks += t
            owner += [i] * len(t)
        enc, frames = enc or self.encode(x)
        r = self.m.model.align(enc, tk.sot_sequence, [toks], frames, median_filter_width=7)[0]
        first = {}
        for ti, fi in r.alignments:
            first.setdefault(ti, fi)
        end = len(x) / SR
        t = lambda k: min(end, first[k] * 0.02) if k in first else end
        out = [None] * len(ws)
        for i in sorted(set(owner)):
            ks = [k for k, o in enumerate(owner) if o == i]
            out[i] = (t(ks[0]), t(ks[-1] + 1))
        return out

    def both(self, x, text, lang):
        """(the times of align(), what is heard), listening once: 30 s at most."""
        from faster_whisper.tokenizer import Tokenizer
        tk = Tokenizer(self.m.hf_tokenizer, True, task="transcribe", language=lang)
        enc = self.encode(x)
        r = self.m.model.generate(enc[0], [[*tk.sot_sequence, tk.no_timestamps]], beam_size=1, max_length=448, suppress_blank=True)[0]
        return self.align(x, text, lang, enc), tk.decode(r.sequences_ids[0]).strip()

    def far(self, x, text, lang):
        """The same for a recording longer than 30 s. A word heard differently has no time: "?"."""
        import difflib
        said = self.hear(x, lang, words=True)
        ws = text.split()
        k = [(i, p) for i, w in enumerate(ws) for p in plain(w)]
        h = [(w, p) for w in said for p in plain(w.word)]
        out = [None if not re.search(r"\w", w) else "?" for w in ws]
        for m in difflib.SequenceMatcher(None, [p for _, p in k], [p for _, p in h], autojunk=False).get_matching_blocks():
            for n in range(m.size):
                i, w = k[m.a + n][0], h[m.b + n][0]
                out[i] = (w.start, w.end) if not isinstance(out[i], tuple) else (out[i][0], w.end)
        return out, "".join(w.word for w in said).strip()


def plain(s):
    return re.sub(r"[^\w]+", " ", s.lower().replace("ß", "ss")).split()
