# Natural voices — how the voice packs are made and kept up to date

The app reads words and example sentences aloud. Instead of the phone's robotic
text-to-speech, every word and sentence is spoken once by a natural **AI voice**,
**Google "Chirp 3 HD", voice "Aoede"** (the same voice for German and French),
packed into `audio/<lang>/`, and downloaded inside the app (first-launch offer,
or Settings → Sound & voice) so it plays offline. Anything without a recording
still uses the phone's voice.

```
decks ─extract─▶ texts.json ─synth (Google)─▶ wav/ ─pack─▶ audio/de/   (served by GitHub Pages)
                                                            manifest.json + shard files
```

No GPU and no model download: each text is one request to Google. The app side
(`js/audio.js`) needs nothing from you.

## 1. One-time setup (about 10 minutes)

1. [console.cloud.google.com](https://console.cloud.google.com): create a project
   (e.g. `vocab-voices`).
2. **Billing**: link a billing account (Google asks for a card even for the free
   tier), then **Billing → Budgets & alerts**: a budget of €1 with an email alert.
3. **APIs & Services → Library**: enable **Cloud Text-to-Speech API**.
4. **APIs & Services → Credentials → Create credentials → API key**. Edit it:
   **API restrictions → Restrict key → Cloud Text-to-Speech API**.
5. Give the key to Claude's environment as a **credential** (environment menu in
   the session title bar → Edit → API credentials → Add credential):
   - **Allowed websites:** `texttospeech.googleapis.com`, **Path prefix:** `/v1/`
   - **Custom header:** Name **`X-Goog-Api-Key`**, Prefix **empty**, Value: the key
   The environment then adds the key to requests for Google's voice service; the
   scripts and Claude never see it. (On your own computer instead:
   `export GOOGLE_TTS_API_KEY=…`.) Never commit the key or paste it anywhere.

   The first thing every run does is a free call (Google's voice list, no
   characters billed) that checks the key works and the voice exists.

**⛔ NEVER SPEND MONEY ON THE VOICE.** Google gives 1,000,000 characters a month
free and **charges by itself** past that (US$30 a million). The scripts stop at
900,000 a month, and no option can take them past 950,000.
Never edit `state/usage.json` by hand, never raise the ceiling, never call Google outside
these scripts. If a session doesn't fit in the month, it waits for the next one.

**Cost.** Google's free tier for Chirp 3 HD is 1,000,000 characters a month.
Both decks together are about **405,000** (German 244k, French 161k), so a full
run is free, and later updates only send the new texts. As a guard, the scripts
keep a monthly count in `state/usage.json` and **refuse to start** a run that
would take that month past 900,000 characters (checked before anything is sent;
safe even with two runs at once). That count only knows about runs made from this repository,
so keep the budget alert too.

## 2. Make the packs

Needs node 18+, Python 3 and ffmpeg (with libopus).

```bash
python tools/audio/run_all.py smoke    # 3 clips per language: key OK, voice OK? (seconds)
python tools/audio/run_all.py full     # everything: about 1.5–2 hours
```

`full` extracts every text the app can say, checks the character budget, makes
every clip (resumable: stop and re-run any time; nothing is made or paid for
twice), retries anything Google refused, packs both languages, checks coverage,
and writes `work/REPORT.md` and a listening page **`work/samples.html`** (48 random
clips with their text). Listen to it, then commit the `audio/` folders. The app
offers the download on its next launch.

**Two voices.** Everything is said by Aoede, a woman; the men in the dialogues by a second voice (`synth.py --man`). The app
asks for their lines with `♂ ` in front (`AUDIO_MAN`, `js/audio.js`): a text of its own, never sent with the mark. No such clip: the woman's plays.
To choose the voice: `python tools/audio/voices.py` (what it would send), `--go` (makes the same dialogue with each: `work/voices.html`).

Google's month turns at midnight in California (10:00 in Beirut in winter): on the 1st, wait for it.

`run_all.py pilot` makes ~20 clips per language and the listening page, to judge
the voice before a full run.

## 3. Changing the decks later: add, edit, remove

The packs are built so that **only what changed** is made again, and only what
changed is downloaded again by people who already have the pack.

| You change the decks… | What happens |
|---|---|
| **Add** a word or sentence | It has no recording yet, so it uses the phone's voice (never silence). `status` lists it. The next run records only the new ones. |
| **Edit** a word or sentence | The old text is no longer used; the new text counts as new. The old recording is dropped from the pack, the new one made. |
| **Remove** one | Its recording is dropped from the pack, and people's phones delete it on their next update. |
| **Re-order** words or decks | Nothing changes. |
| **Add a deck / level** | Only the new clips are made; a few new shard files appear. |
| **Rename** a deck | That deck's clips move to another shard: a few shards change, nothing is re-recorded. |
| **Add a word that another deck already has** | Nothing is recorded or re-downloaded: the clip is shared and stays where it is. |

### The routine (a few minutes)

```bash
node tools/audio/status.mjs --lang de     # how many texts have no recording yet? (no key needed)
python tools/audio/run_all.py full        # makes ONLY the new ones, repacks
git add audio tools/audio/state && git commit -m "Update voice packs" && git push
```
`extract` also prints what is new compared with the published pack, and warns
about cards the voice would read literally ("jmd. anrufen", "[always pl.]",
"der/die", "sth"): write those out on the card (or add an override) before
recording. The warning is repeated in `work/REPORT.md`. Add `--strict` to
`status` to make it exit 1 when anything is missing (for a CI check).

### What is kept, and what can be lost
`tools/audio/work/` (texts, the raw WAVs, about 1.5 GB) is **not** in git and
disappears with the machine or session that made it. That is fine:
- `synth.py` counts every clip already in the published pack as made, so a
  fresh machine only records texts that are new or whose wording changed;
- `pack.mjs` takes those clips byte for byte from the published pack, so the
  rebuilt pack is identical apart from what changed (tested: no WAVs at all
  plus one new sentence → one request to Google, 1 of 22 files changed).

What must not be lost is small and is in git, in `tools/audio/state/`:
`<lang>/spoken.json` (what each clip was made from, so a changed override is
noticed), `<lang>/variants.json` (which clips needed a full stop),
`<lang>/extra.txt` (phrases added from the voice log with `--extra`: every
later run includes them, so their recordings are never dropped) and
`usage.json` (characters sent per month). Commit it together with `audio/`.

### What people get
On launch the app compares versions. If the update is **small** (under 8 MB,
which is any ordinary round of deck edits) it downloads quietly and shows
"Voices updated". A bigger one waits for a tap: a small banner at the bottom
("New voice recordings · 25 MB", **Download**, ✕ hides it until the next pack),
and Settings → Sound & voice → **Update**.
Files the browser has dropped are restored the same way, and a file found missing
or damaged when a recording won't play (`audioHeal`) is fetched again at once, in
the background and without a toast: only after its size and checksum showed it
broken (a phone that refuses the sound downloads nothing), up to 8 MB a visit, the
banner beyond, the old copy kept until the new one is checked. Never in the voice
log: the recording exists. Until a new text is
recorded it simply uses the phone's voice.

How the packs stay small to update: each deck's clips always live in the same
shard file (chosen from the deck's name, clips sorted by key), and encoding is
byte-for-byte reproducible, so editing a deck changes that deck's shard and
nothing else (a text used by several decks stays in the shard it is already
in). Tested on a fresh machine with no work folder: a new German deck, an
edited sentence and a removed card, plus a new French conjugation card →
9 + 3 clips recorded, 3 of 22 and 2 of 15 shards changed; a phone that had the
old pack updated by itself, fetched only those files, and every card,
including the new ones, played its recording, also offline. Measured at full size: adding a word and changing a sentence in
one deck changed **2 of 33 shards (4.4 MB)**; rebuilding everything from scratch
changed **0**.

### Near-silent clips (handled automatically)
For some very short words ("oui", "et", "bist", "ja"…) Google sometimes returns
a quarter second of near-silence instead of speech. `synth.py` checks every clip's
level and re-makes a near-silent one as "word.", "Word.", "word!" or "Word!" until
one is audible (`state/<lang>/variants.json` lists which). `pack.mjs` also refuses
any clip quieter than −30 dB, so the worst case is the phone voice, never silence.
In the first real run this caught 45 of 18,477 clips, all fixed: some by a plain
retry, the rest by a full stop or exclamation mark. The listening page has a
section with the ones that needed a changed spelling, to check by ear.

### Cut-off endings (handled automatically)
Google sometimes stops a clip in the middle of its last sound (the end of
"puissent", "die Standpunkte", "um … zu"). `synth.py` checks how loud the last
50 ms of every clip is: if it is within 25 dB of the clip's peak, the text is
asked for again, then sent as "text." and "text,", and the cleanest ending is
kept. `python tools/audio/synth.py --lang de --redo-cut` re-checks every clip
already made (this re-made 343 German and 105 French clips in the first pass).
Google's takes also vary from one request to the next, so asking again often
gives a better clip.

### The long texts: full stops and commas (automatic)

The texts to read and listen to (deck `_course:read`, sentences only) are sent at 0.9 of the normal speed (the men's German at normal speed: slower, it sounds flat) and as `markup`, with Google's
`[pause]` after a full stop, `?`, `!`, `:` and `;`, and `[pause short]` after a comma (`pace.py`, `mark()`; not inside *4. Mai* or *St. Moritz*).
The marks are counted in the characters. Then, before packing, `pace.py --lang de` gives at least 1.05 s / 0.7 s / 0.38 s where Google stopped
for less, in the quietest spot between the two words: no word is ever split. The app leaves 1.1 s between two lines (`CXR_GAP`).
In the same listening it notes the words Whisper hears differently (`work/<lang>/odd.json`): numbers and silent letters mostly; the rest is to be
listened to and, if it's wrong, made again (`synth.py --redo-file`, then `pace.py` once more).
After that, always `check.py --lang de --all --no-ear --deck _course:read` too: now and then Google adds nonsense of its own to a line, and Whisper may
leave it out of what it writes. A line far too slow for its letters is one of those.
In the pack these texts have 8 files of their own, each text whole in one (`pack.mjs`, `READ_SHARDS`).

### A word said with a foreign accent, cut, or with a breath

Alone, a short word can come out in another language's accent («Religion» was heard as Russian, «streng» as English) and sound hints don't
always cure it. In `overrides/<lang>.json`, `{"say": "Religion.", "after": "Das deutsche Wort heißt:"}` has Google say the word after a few
German words and a long pause, and cuts those off again.

### Listening to the new clips before packing

`check.py --lang de` has every new clip heard by Whisper (on this machine, free) and lists those where a word is missing or wrong, where an
end is cut, with a hole, too fast or too slow. `--no-ear` checks the sound only, in seconds. It and `pace.py` need `pip install faster-whisper`
and `WHISPER_DIR`, the folder of a large-v3-turbo model in CTranslate2 format. `synth.py --skip-deck _course:read` leaves the long texts out.

### "…" in a text
The typographic "…" made Google add a stray sound or clip the end, so it is
always sent as three plain dots "...", which give a clean pause. "je … desto"
alone was read with a French "je", "um … zu" with an English "um" and "ohne
… zu" with "su": those three carry sound hints (below), and for them and
"entweder … oder" the take with a clear pause was picked by measuring several
takes.

### French verb forms are said with their pronoun
A conjugation card's bare form, said alone, is often read as a different word:
"as" came out as "ass" (like the playing card, *un as*), "ai" as "aï", "es" as "ess", "est"
as "east", and "puissent" was clipped. So for French, `extract` gives every
bare verb form that belongs to one pronoun its pronoun ("as" → "tu as", "ai" →
"j'ai", "puissent" → "qu'ils puissent"), and a form shared by several
pronouns too when it is short (≤ 3 letters) or ends in a silent "-ent"
(337 forms). A form that is also an ordinary vocabulary word ("fait", "dit",
"écrit") stays bare. German forms are fine alone, so German is unchanged
(`SAY_WITH_PRONOUN` in `lib.mjs`).

### Phrases the app makes while it runs (verb forms, grammar sheets)
The decks are not everything the app says. Conjugation Slots ("ich würde
besuchen", "bedeuten Sie"), Verb Thread ("ich hatte gedankt"; the form alone in
its 🎧 rounds), the verb cards ("triffst dich", "rufen Sie an"), the grammar
sheets' examples, the idiom cards and Today's "Sentences" items build their
phrases on the fly. `runtime.mjs` loads the app in a browser and lists every
one of them in `state/<lang>/runtime.tsv`, which `extract` / `synth` / `pack`
then treat like deck texts.

The 📖 course is listed too (German): every drill item's whole right sentence
for each accepted answer, a conversation's lines, the line answered or
transformed, a writing model, and each course sheet's examples; and for every
sheet (the verb track's too) the German sentences of its table and its quiz's
right sentences — a quiz question made from your verbs ("du ___ (fahren)")
says the form as the verb track does, and an English option says nothing.
One deck per lesson (`_course:<section>`) or sheet (`_sheet:<id>`), so new
clips land in a few shards. `tests/run.mjs say` checks in the app that
everything a drill or a quiz says (each verb sheet's quiz drawn several
times) is in the pack.

It never copies the app's wording: each feature has one function that says
what is spoken (`conjSayText`, `threadSayText`, `vxSayText`, `gsSayText`; for
the course `cxSayText` / `cxSayAll`, `cxQuizSayText` and `gsCellSays`), the
app speaks through it and `runtime.mjs` calls the same one. Change how a game
speaks there, re-run `runtime.mjs`, and the list follows. It is rebuilt in full
each time, like the decks: a phrase the app no longer says is dropped, and
its recording leaves the pack at the next `pack`.

```bash
node tools/audio/runtime.mjs --lang de --levels a1,a2 --dry   # how many, how many characters
node tools/audio/runtime.mjs --lang de --levels a1,a2         # write state/de/runtime.tsv
node tools/audio/runtime.mjs --lang de                        # later: same levels (kept in the file), app changes picked up
node tools/audio/runtime.mjs --lang de --check                # exit 1 if the file is not what the app says now
python tools/audio/run_all.py full --langs de                 # record what is new, pack
```
All of it is large (German ~710k characters, French ~830k with its verb
track: more than one month's free tier), so it goes level by level, a month
apart (`--levels`; `--skip thread-ear` leaves out the 🎧 forms alone). Only
verbs a game can actually offer are listed (a verb with a card of its own).
Re-run it after adding verbs, grammar sheets or idioms, or changing what a
game says. `--verbs erziehen,begleiten,…` adds single verbs of a later level
in full (a month's leftover characters spent verb by verb; remembered in the
file like `--levels`). The word clips are split over 80 shards (German) and 60 (French),
sized for the full lists, so later levels need no re-split (`pack.mjs` keeps
the count from the published manifest).

**When not everything fits in the month:** record what the learner reaches first (keep those entries of
`work/<lang>/texts.json`, run `synth.py --max-chars-month N`, put the whole file back with `extract.mjs`, then
`run_all.py pack`), and name the lessons that wait in `state/waiting.json`. The `runtime` test then fails only for
a missing recording nobody meant to leave, or a lesson still on the list once it is recorded.

A long run inside a Claude session can hit its 2-hour limit for one
command: `synth.py` simply carries on where it stopped when run again.

### Hearing German inside the exercises (German app)
Once a question is answered — never before — the whole right sentence plays
once (a gap filled in: "Wir haben ___ Hund." + keinen → "Wir haben keinen
Hund."), most usefully after a miss; Next stops it. It starts 0.1 s after
Check (`SAY_AFTER_MS`): while a question is asked, the shard holding its
answer is read ahead into memory (`audioWarm`; a cold German sentence shard
is up to ~10 MB, slow to read on a phone), and nothing is played. A conversation put in
order plays its lines one after another (`speakLines`, feedback.js; anything
said meanwhile, or Next, ends it). Today's gap item says its whole sentence,
a plural item its plural ("die Katzen"); a writing exercise, once saved, its
model. ⌨️ Type Rush, ⏱️ Timer and ⚡ Speed Blitz say the word after every
answer, 🌧️ Word Rain once a word is caught or missed, 👾 Boss Battle (and Today's minions) after a hit or a miss (in 🗣️
say-it mode it was said at Show), 🎧 Listen & Pick says it again, ✅ True or
False after a miss (a
right swipe moves on at once, and the next pair is judged by eye). Silent on
purpose: a wrong pair in Match Pairs (the pair is still to be found), the
first step of a two-step Gap Fill (the sentence would give the second away). Every German word or
sentence the app has revealed carries `data-tap-say` (`sayTapAttrs`,
ui-helpers.js) and plays again on a tap, from the pack or the phone's voice:
the course's miss card, "Also right", models and conversation lines, the
sheet quiz's answer, a sheet's table sentences, the games' lesson card (word
and example), the miss list after a game, Today's answer and the verb track's
form. Selecting German text in a sheet or an answered question's feedback
(`data-say-zone`) plays the selection's recording; without one it stays silent:
never the phone's robotic voice. The voice log notes it only when the selection
takes in a phrase the app itself marks as playable and the pack lacks it
(`sayGaps`), never an explanation, a translation or half an example. Why never before the answer: only right German is
recorded, so hearing a candidate in the natural voice would give it away; a
spelling exercise checks first and speaks after. No setting: the Sound switch
rules it. One listener (`sayTapInstall`, feedback.js) handles every tap. The
French app is unchanged. Tested by `tests/run.mjs say`.

### Fixing one clip or a pronunciation
- **A long text:** its player has its own ⚑ (`course-play.js`, `rpFlag`): it pauses and asks which
  sentence, the one just heard already chosen. The flag is the line (one clip), the sentence and its second go into the note:
  `line | «sentence» (0:11) note`; two sentences of one line are two notes. While the text is still hidden
  (an exercise's questions open, the mock) it shows times only, and the ⚑ at the edge stays away: its sheet shows the text.
- **Flagging in the app:** a card that has just said a recording has a small ⚑ in its row of
  buttons, next to ✏️ (`audioFlagBtnHtml`, audio.js). It names the last thing heard — the word, or the
  example you tapped — and isn't there when that was the phone's own voice, with Sound off or in 👵 Grandma
  mode; amber once flagged. Where a screen has no such row (a game's quick rounds, a sentence tapped in a
  sheet) it is a small tab at the right edge for a few seconds. Tapped, it says the recording again and asks
  what is wrong: one tap for the usual reasons (`AUDIO_WHY`: accent is wrong, voice cut off, wrong word,
  unclear), a line for anything else, all optional. They are the flag's note, in English in both apps:
  `text | accent is wrong · voice cut off · the end is swallowed`. Tapped again on one already flagged: change it,
  or "It sounds fine: remove the flag". Settings → Account → For developers → "Copy voice log"
  copies the flagged recordings together with the phrases that had no
  recording. **Copying changes nothing: an entry leaves by itself once it is
  fixed** — a flag when this device's pack has a newer recording than the one
  flagged (or none of that text any more), a phrase when the pack has its
  recording, a silent place when it speaks again after an app update. The
  pack's manifest says which recordings were replaced, and in which version
  (`redo`, `hist`: written by `pack.mjs`); each flag carries the version it was
  heard in, so flagging the new recording too puts it back in the list.
  **Word edits come along:** with any in "My
  word edits" the row reads "Copy voice log & word edits" (or "Copy word
  edits", with an empty log), and the same tap adds them below, from the line
  "WORD EDITS — …" on. They are for the deck files: `extract` and `synth` stop
  reading at that line. A copy never removes them from "My word edits"; each
  goes by itself once the deck files carry it. The log syncs with your progress (signed
  in): flag on the phone, copy on the laptop — one list with every device's
  entries and every device's notes (the same phrase flagged on two devices
  keeps both notes). What is fixed goes on all of them and never comes
  back from a device that hadn't synced yet, and anything flagged,
  noted or written since stays, whatever that device's clock says
  (each entry has its own id; `tools/sync/test-voice-log.mjs` checks nothing
  is ever lost). A note box left as it is keeps the notes; new text replaces them.
  Paste it to Claude, or save it as `log.txt`: `--redo-file
  log.txt` re-makes the flagged ones, `extract.mjs --extra log.txt` adds the
  missing ones. The notes say what to fix (an override, a sound hint, or just a
  new take).
- **A clip sounds wrong:** put its text (one per line) in a file, run
  `python tools/audio/synth.py --lang de --redo-file list.txt`, then
  `python tools/audio/run_all.py pack`.
- **Google keeps mispronouncing a word:** add it to `tools/audio/overrides/<lang>.json`,
  e.g. `{"Hallo": "Halo"}` (the deck text → how to say it). It's used for
  synthesis only; the app still finds the clip under the original text. The
  next `synth.py` / `run_all.py full` re-makes it by itself: `state/<lang>/spoken.json`
  remembers what each clip was made from, and a clip whose wording changed is
  made again. The German overrides also spell out placeholders ("Ich heiße
  (name)." → "Ich heiße …"). Better still, fix the card itself: Google reads
  dictionary shorthand literally, so cards say "jemandem etwas versprechen",
  not "jmd. (DAT) etw. (AKK) versprechen" (the case goes in the card's hint), and
  notes go in round brackets, which the app leaves out when it speaks:
  "die Vokabeln (always pl.)".
- **Google uses the wrong sounds for a word** (a French "je" in "je … desto", an
  English "um", "zu" as "su"): give the override a sound hint in IPA,
  `{"je … desto": {"say": "je ..., desto ...", "sounds": {"je": "je", "desto": "dɛsto"}}}`.
  Google follows it (Chirp 3 HD "custom pronunciations"). It checks the IPA and
  refuses what it doesn't take ("je", not "jeː"; "fɛrdinə" and "fɛɐdinə" for
  "verdiene" were refused, the full "fɛʁˈdiːnə", stress and length marked, was
  taken): if one is refused, try the full transcription.
  Changing a hint re-makes the clip like any other override change.
- **To hear chosen clips:** list them in a JSON file
  (`{"de": {"Abbreviations": ["z.B.", "d.h."]}}`) and run
  `node tools/audio/samples.mjs --check list.json --out check.html`.
- **Places that said nothing** (detected by themselves): every answer,
  anywhere — a game's hit or miss, a course or sheet-quiz item, a Today
  card, the verb drill, a flashcard — expects the app to say something
  within 1.5 s (Sound on). When nothing is said, the place goes in the same
  voice log, third list "Exercises that said nothing:" — one line per place,
  how often (up to ×20+) and the last example: `Type Rush · miss · ×3 · e.g.
  der Hund`. The exercise names itself (`audioExpectSay` in games-core's
  hit/missed, course-ui's `cxAnswered`, grammar-ui's `gsQuizAnswered`,
  verb-drill's `vdGrade`); every other mode is caught by `questEvent("answer")`
  ("Today · cloze · miss"). Silent on purpose, so not listed (`audioQuietOk`):
  a right swipe in True or False, a wrong pair in Match Pairs, the first
  step of a two-step Gap Fill, "That fits too", a "my typo" turned right,
  your journal text, a writing model of loose endings, a sheet-quiz answer
  in English. Nor is an answer left before it
  was said: Next within SAY_AFTER_MS of Check (a quick "pick, then Next")
  ends it unsaid — the learner moved on (`audioQuietLeft`, from
  `speakStop`). These lines are for deciding what
  to make speak next; `extract` and `synth` ignore them.
- **Phrases the app had to speak with the phone voice** (a verb form a game
  made up, say): they are in the same "Copy voice log"; save it as `log.txt`,
  then `node tools/audio/extract.mjs --lang de --extra log.txt` and run as above.

## 4. The individual steps

```bash
node tools/audio/extract.mjs --lang de     # every text the app can say → work/de/texts.json (+ what changed)
node tools/audio/status.mjs  --lang de     # coverage of the published pack
python tools/audio/synth.py  --lang de     # make the clips with Google (resumable; --engine tone = test beeps)
node tools/audio/pack.mjs    --lang de     # → audio/de/  (and what changed for existing users)
node tools/audio/samples.mjs               # → work/samples.html, a listening page
```
German is about 10.8k clips, French about 7.7k (words and short phrases 5.8k /
4.0k, sentences 5.0k / 3.7k).

## 5. Size and format

`pack.mjs` trims silence, evens out loudness, and encodes mono Opus at 24 kbps
(`--bitrate`). The full pipeline at full size with test tones of speech-like length
gave **German 65.6 MB** (words 20, sentences 46; 33 shard files) and **French
43.7 MB** (13 + 31; 22 files). Real speech at the same bitrate should come out
similar or smaller; `pack` prints the real figure. People can download words
only or everything.

Opus-in-Ogg plays in current Chrome, Firefox and Edge, and in Safari/iOS from
18.4. If older iPhones matter, build with `--format aac --bitrate 40` (about
1.7× larger). The format is written into `manifest.json`; the app needs no
change, and a browser that can't play it simply keeps the phone voice.

## iPhone / iPad (Safari and the home-screen app)

- **iOS 18.4 or later is needed for the default Opus pack.** Before 18.4
  Safari can't play Opus in an Ogg file (it only did in Apple's CAF format,
  which no other browser reads). On such a phone the app simply hides the
  feature and keeps the system voice; nothing breaks. For older iPhones build
  with `--format aac --bitrate 40` (about 1.7× larger, plays everywhere).
  The AAC pack builds and is correctly hidden by browsers that can't decode it,
  but I could not run AAC playback anywhere (the test browser has no AAC
  decoder), so check it on a real phone before relying on it.
- **Silent switch and music.** The recordings play through an HTML `<audio>`
  element, which iOS treats as media playback: they play even when the ringer
  switch is on silent (the old system voice did not), and they can pause music
  or a podcast that is playing. Once a pack is installed the app's own chimes
  follow the same rule. There is deliberately no setting for this and no
  "natural voice" switch: the Sound switch (Settings → Sound & voice) is the one
  way to silence the app, and the system voice is only the fallback. For someone
  who hasn't downloaded the pack the app never touches audio.
- **Storage.** The home-screen app is exempt from Safari's rule that deletes a
  website's stored data after 7 days without a visit; a plain Safari tab is not.
  The app notices missing and damaged files, mends a few by itself and offers "Repair". The home-screen app also
  has its own storage, separate from Safari: a pack downloaded in a tab must
  be downloaded again inside the installed app.
- **Download while locked/backgrounded.** iOS suspends a backgrounded page, so
  the download pauses. The app keeps the screen awake while it downloads, shows
  "Keep the app open", and resumes from where it stopped.

### Checking a real iPhone (5 minutes)
1. Open the app (ideally the home-screen version), accept the download offer on
   Wi-Fi. Watch the progress pill; lock/unlock the phone once midway, then
   tap Download again if it stopped.
2. Settings → Sound & voice → **▶ Hear a sample**. It reports plainly if the
   phone won't play it.
3. Play a Today session: words and sentences should sound natural; tap 🐢
   Slower. With the ringer switch on silent you should still hear them.
   Turn the **Sound** switch off: everything should go quiet.
4. Turn on airplane mode, force-quit the app, reopen: words should still play.
5. With music playing in the background, note whether it pauses.

## Tests
```bash
node tools/audio/tests/run.mjs          # all of them, about 10 minutes; or name some: pack games flag flagspam say heal logs runtime update
```
They run the app in a real browser (Chromium, through Playwright, installed in
`tools/audio/tests/` on the first run) and never call the real Google: the
update test uses `tests/fake_google.py`, a fake Google server that also
misbehaves on purpose (rate limits, errors, near-silence, cut-off clips).
- **pack:** the published packs in the app: download, every deck text finds its
  recording, every clip decodes, sound starts fast, no page errors.
- **games:** every game in both languages, no page errors.
- **flag:** the ⚑ beside the word and at the edge, its sheet, and the "Copy voice log" row, with the word edits it copies along.
- **flagspam:** the ⚑ hammered: taps, clicks and keys on it, in its sheet and all around it, on every kind of
  card, both apps. One sheet at most, flagged once, nothing graded by it, no listener left behind.
- **say:** hearing German in the exercises: nothing said or tappable while a
  question is asked; after it, the whole right sentence said once and tappable
  (course drill, sheet quiz, a sheet's tables, the games' lesson card); a
  selection plays its recording or stays silent, never the phone's voice, and only a playable phrase without a recording is logged; a tap never also moves a game on;
  principal-part hints shortened while a card asks; the French app untouched.
- **heal:** a recording's file missing, damaged or cut short in the middle of a lesson is
  fetched again by itself; nothing is fetched when the file is whole, offline or past the
  limit; a bad download never replaces what is there; removing the pack wins.
- **runtime:** `runtime.tsv` is exactly what the app says now (`--check`), and
  the published pack has a recording for every text (`status --strict`).
- **update:** adding decks later on a fresh copy with no work folder. The update
  routine records only what is new; then a phone that has the current pack
  updates by itself, fetches only the changed files, and every card, new ones
  included, plays its recording, also offline.

Run them after changing `js/audio.js`, the tools or what a game says aloud, and before publishing a
rebuilt pack.

## What was and wasn't tested
Tested here:
- The Google generator against a fake Google server that misbehaves on purpose:
  rate-limit and server errors (retried), a refused text (recorded, the rest
  carries on), audio without a WAV header (wrapped), a wrong or missing key (stops
  at once with what to check), the budget cap (refuses before sending anything;
  holds with six processes at once, no lost counts), the request rate (retries
  included), resume without re-sending, and the key never appearing in output,
  files or URLs.
- The whole pipeline at full size for both languages with test tones (18,477
  clips), including killing it midway and restarting; a real deck edit through
  the maintenance routine; byte-identical rebuilds; stable shards.
- The whole app side in Chromium: first-launch offer, download with progress,
  stop and resume, damaged-file rejection, storage full, a dropped connection,
  offline playback, quiet auto-update (and not for big updates, offline, or with
  no pack), repair, words-only, fallback to the phone voice, old and new service
  workers, every game in both languages with no errors, every clip decoding, and
  100% of deck texts finding their recording.

**Not tested:** a call to the real Google service (that needs your key: the
`smoke` step does it in seconds), anything on a real iPhone (use the checklist),
AAC playback, and how the voice sounds (listen to `samples.html`).
