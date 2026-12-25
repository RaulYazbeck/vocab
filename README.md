# vocab

## The French course
The French app (`fr/`) has its own grammar course in Spanish, A1 to B1 (81 lessons, texts to write, DELF B1 mocks), on the same engine as the German one: how it works is in [`tools/course/README.md`](tools/course/README.md), the plan and its log in [`PLAN-FR.md`](PLAN-FR.md), and the two apps feature by feature in [`tools/fr-parity/CHECKLIST.md`](tools/fr-parity/CHECKLIST.md).

## Placement test
A learner who isn't new takes a short test that finds their place, even in the middle of a level: [`tools/placement/README.md`](tools/placement/README.md).

## Natural voices
Words and sentences can be read by recorded natural voices instead of the phone's text-to-speech. The app side is `js/audio.js`; how the audio packs are generated is in [`tools/audio/README.md`](tools/audio/README.md).

## Personal Hub
The German app feeds the German tab of my Personal Hub: my written texts (for my tutor to correct there) and the app's
own numbers. The app writes one summary doc; a box agent's bridge does the rest — see [`tools/hub/README.md`](tools/hub/README.md).
