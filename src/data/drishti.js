// Content for /drishti/, the Drishti case study.
//
// Drishti is an NGO project (Lend A Hand India, through JPMorgan Chase Force for Good). It is
// cleared to be showcased through its demo videos, but its code is private: no repo link, file
// path, command or code snippet may appear here. The renderer refuses to build the page if a
// GitHub repo link shows up.
//
// Headline numbers are tied to vault achievement ids (`a:`), and the build fails if one is not
// active. Method details come from the project's own write-up (the Circuit Photo Grader report).
// Inline **bold** is the only markup allowed in prose.

export const playlist = 'https://www.youtube.com/playlist?list=PLIsrzq_NZpes';

// The "Drishti Explained" series, in playlist order.
export const videos = [
  { n: 1, id: 'r_94orFVwSo', title: 'Drishti in Ten Minutes', length: '10:04' },
  { n: 2, id: 'p98KlLYrwSs', title: 'Running Drishti Yourself', length: '5:18' },
  { n: 3, id: 'bjO-LUJXbVQ', title: 'The Circuit Behind the Photo', length: '5:24' },
  { n: 4, id: 'OF35VhsMDAM', title: 'How a Computer Sees', length: '4:35' },
  { n: 5, id: 'k2Vh_3oyE3M', title: 'Finding the Parts', length: '4:18' },
  { n: 6, id: '2z_XjMvBLKE', title: 'When the Photos Change', length: '3:55' },
  { n: 7, id: 'sd8S8Z91YE4', title: 'Finding the Wires', length: '4:57' },
  { n: 8, id: 'DkZSBXhMNBQ', title: 'Big Photos, Small Tiles', length: '4:12' },
  { n: 9, id: 'I8j0B0W07hI', title: 'Teaching the Wire Model', length: '4:58' },
  { n: 10, id: 'jFzDQCCCyh4', title: 'A Ruler Hidden in the Board', length: '4:21' },
  { n: 11, id: 'deIO7qZoX04', title: 'Mapping Every Pin', length: '4:23' },
  { n: 12, id: 'y5Zr0ERVMB4', title: 'Following the Wires', length: '4:36' },
  { n: 13, id: 'M6MsVzA8ByQ', title: 'From Wire Ends to Pins', length: '3:44' },
  { n: 14, id: 'RAxT-Nh0VCg', title: 'From Wires to Nets', length: '4:08' },
  { n: 15, id: '5epm_mFNqxU', title: 'Rules Under Uncertainty', length: '5:41' },
  { n: 16, id: '8CbxNvuUzLc', title: 'The Score and the Report', length: '4:55' },
  { n: 17, id: 'Two39ZqpYVE', title: 'Proving It Works', length: '4:37' },
  { n: 18, id: 'aQWMWK4BmPg', title: 'The Annotation Loop', length: '3:50' },
  { n: 19, id: 'PPXMZBRYE6g', title: 'Owning Drishti', length: '5:01' },
];

export const drishti = {
  project: 4, // vault project id
  title: 'Drishti · grading Arduino circuits from a photo · Ayan Sadhukhan',
  description:
    'Drishti grades a student\'s Arduino circuit from a phone photo: YOLO12m-seg finds the parts, DeepLabV3+ traces the wires, and fixed rules check the connections. Built for Lend A Hand India through JPMorgan Chase Force for Good.',
  kicker: 'JPMorgan Chase Force for Good × Lend A Hand India',
  lede:
    'Drishti grades a student\'s Arduino circuit from a phone photo. It finds the parts, traces every wire, works out which pins are joined, and checks that against the correct circuit. When it is not sure, it asks a teacher instead of guessing.',
  context: [
    'Lend A Hand India runs vocational education in **15,000+ schools across 20+ states**. In its mechatronics course, students build a circuit experiment that is assessed against a rubric. Drishti automates that assessment from a photo of the finished circuit.',
    'It was built by a 10-person JPMorgan Chase Force for Good team working across mechatronics, agritech and healthcare. **I solely owned the mechatronics track**, which is Drishti.',
  ],
  codeNote:
    'The code belongs to the NGO and stays private. Instead, the 19-part video series "Drishti Explained" walks through every stage; each section below links the episodes that cover it.',
  heroVideos: [1, 2],
  figures: [
    { v: '59 → 195', l: 'parts detected on 30 unseen photos (of 210), after fine-tuning YOLO12m-seg', a: 20 },
    { v: '0.85', l: 'wire skeleton F1 on held-out photos, from the DeepLabV3+ wire model', a: 20 },
    { v: '67 / 67', l: 'seeded wiring faults caught by the rules, with 0 false alarms on 22 valid circuits', a: 29 },
    { v: '0', l: 'correct circuits wrongly failed across 263 development photos', a: 29 },
  ],
  // Achievements listed under "My part", in order.
  mine: [21, 20, 29],
  tech: ['Python', 'YOLO12m-seg', 'DeepLabV3+', 'EfficientNet-B2', 'Union-find netlists', 'Gemma 4 (open-weight)', 'Kaggle GPUs'],
};

// The page's chapters, in order. `videos` are episode numbers from the list above.
export const chapters = [
  {
    id: 'impact',
    label: 'Why it matters',
    title: 'From visiting every desk to reading one report.',
    videos: [],
    compare: {
      before: {
        title: 'Today: the instructor checks every desk',
        steps: [
          'Walk to each of 100 desks, one at a time',
          'Lean in and trace every wire by eye, about twelve connections per circuit',
          'Find a dangerous connection only on reaching that desk',
          'Score each circuit against the rubric by hand',
        ],
      },
      after: {
        title: 'With Drishti: the instructor checks what was flagged',
        steps: [
          'Each student photographs their finished circuit',
          'Dangers open the report with a red banner, before any points',
          'Every requirement is marked present, missing, wrong or unsure, with the reason and a close-up crop',
          'The instructor reviews only what Drishti flagged, and helps the students who need it',
        ],
      },
    },
    body: [
      'Picture an instructor with a class of 100 students. To assess the circuit experiment, they walk to every desk, lean in and follow each student\'s wires by eye. Is the sensor powered? Is its signal on an analog pin? Is the relay on the pin the code uses? Is the pump in the relay\'s loop? That is about twelve connections per circuit, a hundred times over, and most of that time goes into confirming circuits that are already fine.',
      '**Drishti turns that inspection into a report.** Each student photographs their circuit, and the instructor gets one report per student. Anything dangerous is flagged at the top. Every requirement is marked present, missing, wrong or unsure, with the reason and a close-up crop of the pins in question. The score shows which metrics are decided and which are waiting for the instructor. **The instructor\'s job shifts from inspecting every circuit to checking what was flagged**, which cuts the time spent assessing and gives it back to teaching the students who are stuck, with the report pointing at exactly which wire to look at.',
      '**The same check in every classroom.** The rules are fixed code, so the same wiring gets the same result for every student, whoever is grading and whichever school it is. Wire colour is never held against anyone, and every circuit gets a written report instead of a judgement made in passing. For an organisation running vocational education in 15,000+ schools, that consistency matters as much as the time saved.',
      '**Safety first.** A 9 V battery wired into the Arduino\'s 5 V side, or a shorted supply, can damage the board. Drishti checks for these before anything else and puts them at the very top of the report.',
      'Drishti is built to be careful, so while its image stages are still improving, it sends every photo to the instructor anyway (see Where it stands). As it gets surer, the share of work it hands back to the instructor shrinks to what genuinely needs a person.',
    ],
  },
  {
    id: 'circuit',
    label: 'The circuit',
    title: 'An automatic plant waterer, seen from a phone.',
    videos: [3],
    body: [
      'The students build an automatic plant waterer. A soil-moisture sensor reads how wet the soil is and an Arduino Uno reads that value on an analog pin. When the soil is dry, the Arduino switches a relay from a digital pin, and the relay turns on a small pump powered by a 9 V battery.',
      '**"Correctly wired" is a short list of connections.** The sensor gets 5 V and ground and sends its reading to an analog pin. The relay gets 5 V and ground and takes its signal from a digital pin. Those two pins match the ones in the code. The battery, the relay\'s switch and the pump form one loop, and the fork probe is plugged into the sensor. And nothing dangerous: the 9 V battery must never reach the Arduino\'s 5 V side, and nothing may short a supply.',
      '**Why a photo makes this hard.** Breadboard pins sit 2.54 mm apart, which in a phone photo of a whole desk is often only 9 to 19 pixels. Wires cross, curve and hide under each other, often share a colour, and end in small black plugs that cover the very pin they connect to. A teacher can lean in and look; Drishti has only the pixels.',
    ],
  },
  {
    id: 'pipeline',
    label: 'How it checks',
    title: 'Seeing first, judging second, and only one file crosses between.',
    videos: [],
    diagram: true,
    body: [
      'A teacher checking a circuit does three things: recognise the parts, follow each wire from end to end, and compare what is connected with what should be. Drishti does the same, in eight stages.',
      'The first five stages only look at the photo. **They never see the correct circuit**, so a perception mistake cannot be quietly "corrected" into a pass. The only thing that crosses to the judging side is the list of connections, which also meant the rules could be built and tested before the image models were ready.',
      'The judging side is fixed code, so the same connections always give the same result. A reasoning model takes a second look, but **it may only add doubt**: it can send a circuit to a teacher, never pass a fault or fail a student on its own.',
    ],
  },
  {
    id: 'parts',
    label: 'Finding the parts',
    title: 'A detector for the seven parts, and what happened when the photos changed.',
    videos: [4, 5, 6],
    body: [
      'Parts are found with **YOLO12m-seg**: YOLOv12 medium with an instance-segmentation head, about 22.4 million parameters. For each part it gives a box, a class, a confidence and a pixel mask. It was fine-tuned from pretrained weights on Kaggle GPUs, on a pool of **3,147 images** (3,075 of single components, 72 of whole circuits) across nine classes: Arduino, battery, three breadboard sizes, pump, relay and two names for the soil sensor. At epoch 55 the validation mask mAP50-95 was 0.942.',
      'That score did not survive new backgrounds. On student-style photos, with all seven parts on yellow, black or white sheets, the detector **missed most parts entirely**. Of the parts it did find, 80% were named right, so the failures were missing boxes, not wrong names, and no renaming rule could fix a box that does not exist. The likely cause: the training pictures were mostly single components on their own.',
      'So the detector was fine-tuned again on **hand-outlined photos of whole circuits**. On 30 unseen photos holding 210 parts, the number detected exactly once rose **from 59 to 195**. Its class names are not trusted alone: the relay and the sensor module look alike, so Drishti tells them apart by size.',
    ],
  },
  {
    id: 'wires',
    label: 'Finding the wires',
    title: 'Thin, curved, overlapping wires, traced pixel by pixel.',
    videos: [7, 8, 9],
    body: [
      'Wires are thin and curved, so boxes do not fit. A **semantic segmentation** model labels every pixel as background, wire, Dupont collar (the black plug on a jumper\'s end) or boundary. Each trained model got a number, M1 to M12b.',
      '**The architecture choice came from a failure.** A U-Net++ pretrained on WireSeg-36K, a public set of about 36,000 computer-drawn wires, learned "thin bright line means wire" and marked 10.10% of a bare board as wire: it was reading floor-tile grout. **DeepLabV3+** gives every pixel a wider view (atrous convolutions with spacings of 12, 24 and 36 in its ASPP block), and the same check fell to 0.25%. The final recipe is DeepLabV3+ on a smaller **EfficientNet-B2** encoder (noisy-student weights), on the reasoning that about 160 labelled images would over-fit a larger ResNet-34. Its first run (M5) flooded none of 338 test frames, where the ResNet-34 models flooded 32 each. The synthetic pretraining was dropped.',
      '**Big photos, small tiles.** A photo is up to 4,624 px on its long side and a wire can be 7 px wide, so shrinking the photo would erase it. Training and prediction use 512 × 512 tiles at native resolution, 384 px apart, and the overlaps are averaged and stitched back. Prediction also averages the photo with its left-right and top-bottom flips, which cut false collars from 2.7 to 1.2 per photo.',
      '**Teaching the model.** The loss adds BCE, Dice and **clDice**, a skeleton-aware term that punishes a broken wire even when most of its pixels are right. Scale augmentation (zoom 0.6 to 1.4) copes with students shooting from different distances. The encoder starts frozen; earlier attempts to unfreeze it collapsed every time, and the version that worked locked BatchNorm statistics and used small fixed learning rates.',
    ],
    table: {
      caption: 'Wire models on the fair held-out photos (15 photos never used for training or picking an epoch).',
      head: ['Model', 'What changed', 'Skeleton F1', 'Collar F1'],
      rows: [
        ['M1', 'U-Net++, ResNet-34 encoder', '0.669', '0.121'],
        ['M4', 'DeepLabV3+, ResNet-34 encoder', '0.472', '0.139'],
        ['M5–M7', 'DeepLabV3+, EfficientNet-B2 encoder', '0.66–0.71', '0.18–0.23'],
        ['M8', '+ scale augmentation', '0.717', '0.364'],
        ['M10', '+ first round of hand-corrected photos', '0.823', '0.616'],
        ['M11b', '+ focus spots, trained longer', '0.854', '0.736'],
        ['M12b', '+ careful encoder unfreeze', '0.854', '0.751'],
      ],
      note: 'M12b covers 94% of the true wire centre-line, and about half of what it misses sits at wire ends and beside collars, which is exactly where connections are decided.',
    },
  },
  {
    id: 'pins',
    label: 'Every pin',
    title: 'A ruler hidden in the breadboard.',
    videos: [10, 11],
    body: [
      'To say which pin a wire lands on, Drishti first needs the photo\'s scale. The pin pitch is a fixed 2.54 mm, and the breadboard\'s own holes are the most reliable ruler. Scale is estimated three ways, from holes, from part sizes and from wire plugs, and the most trusted source wins.',
      '**Autocorrelation** slides the map of holes over itself and notes the shifts where it lines up again: those shifts give the grid\'s directions and spacing. A least-squares fit then gives every hole a row and column. This fitted 127 of the 129 boards the detector boxed, and when the detector missed the board entirely, a search for the same square hole grid across the photo found it anyway. Across 263 development photos, the board is now placed on 218.',
      'The result is a **pin atlas**: where every pin and hole sits in the photo. If a pin cannot be placed, Drishti refuses to say what is plugged into it. The Arduino\'s headers are the hardest part, because they sit against a dark board and chip.',
    ],
  },
  {
    id: 'nets',
    label: 'Wires to nets',
    title: 'From a mask of pixels to a list of connections.',
    videos: [12, 13, 14],
    body: [
      '**Following the wires.** The wire mask has no separate wires in it, so a tracer makes them. It thins the mask to a one-pixel skeleton and reads that as a graph, with ends and crossings as nodes. It prunes stubs shorter than about two wire widths, and at each crossing it pairs the branches that bend least, with colour breaking ties. Then it walks each wire from end to end.',
      '**From wire ends to pins.** An end rarely lands exactly on a hole. Each end gets candidate pins within 1.5 pitches, each with a probability that falls with distance. "Not on any pin" always keeps a small weight, and surer ends claim their holes first.',
      '**From wires to nets.** A net is a group of pins that are electrically the same. **Union-find** builds them: it joins the two ends of each wire, each breadboard strip and rail (a split rail is two nets), and the links inside parts, such as the Arduino\'s several GND pins. The relay\'s COM–NO contact is a switch, so it stays apart.',
    ],
  },
  {
    id: 'judging',
    label: 'Judging',
    title: 'Rules that decide only when they are sure.',
    videos: [15, 16],
    body: [
      '**Rules under uncertainty.** A fixed program compares the nets with the correct circuit. A requirement is present when its pin shares a net with its target, wrong when it reaches the right part at the wrong pin (sensor output on A1 instead of A0), and missing otherwise. Dangers, such as 9 V on a logic pin, are found or not found.',
      'Wire ends are uncertain, so the engine tries every plausible reading, weighted by probability (up to 256 combinations, otherwise a sample). **A status is decided only at 95% probability or more**, and a danger counts as absent only below 1%. Anything in between goes to a teacher. A requirement can only be "missing" if its pin was actually located in the photo; otherwise it is "unsure", so a circuit is never failed for what the camera could not see. On 89 written circuits (67 seeded faults, 22 valid variants) the rules caught **67 of 67 faults with 0 false alarms**, with identical reruns, on both the development suite and a sealed test suite.',
      '**Why the language model may only add doubt.** In a side-by-side test, the same kind of model (Gemma 4) was given the whole photo and the assignment and asked to list every wire. In **40 of 40 photos** it reported the relay on D13, the pin the assignment asks for, when the photo showed it near D6. It reports the circuit it was told to expect. So in Drishti the reasoning model (Gemma 4 31B by default) only reviews evidence the pipeline found, with close-up crops: if it disagrees or is unsure, the circuit goes to a teacher; it never turns "missing" into "present".',
      '**The score and the report.** First a safety gate checks four dangers. A confirmed one sets the score to 0 and opens the report with a red banner; a possible one withholds the score for review. Then nine metrics share 100 points, and every metric that depends on an unsure connection waits for a teacher. Wire colour is never scored. The report lists each metric with its reason and the crops it rests on.',
    ],
    rubric: [
      ['Sensor powered', 10],
      ['Sensor signal reaches an analog pin', 10],
      ['Relay powered', 10],
      ['Relay controlled from a digital pin', 10],
      ['Pins match the code', 20],
      ['Pump switched by the relay', 25],
      ['Probe connected to the sensor module', 5],
      ['No stray or extra connections', 5],
      ['Photos show every connection clearly', 5],
    ],
  },
  {
    id: 'proof',
    label: 'Proving it works',
    title: 'Frozen photos, sealed tests, and an annotation loop that knew when to stop.',
    videos: [17, 18],
    body: [
      '**A model can memorise its training pictures**, so only unseen photos say how it will do on a student\'s desk. On 30 September 2026 the project froze 100 photos in whole layout groups. The folder is read-only, a list of file hashes is committed, and a guard stops any script that touches them. Its slices (new layouts on known backgrounds, bare wood, build steps) are scored separately, never averaged, and the "fair" wire scores above come only from slices that were never used to pick an epoch.',
      '**The annotation loop.** The model drafts a mask and a person corrects it. Comparing draft with correction shows exactly where the model is wrong: deleted collars became hard negatives, and the corrections gave 557 focus spots (false wires, shadows, missed wires, missed collars) to train on. The first round, 29 corrected photos, lifted skeleton F1 by 0.105 and collar F1 by 0.25. A second round of 12 photos changed nothing measurable, so annotation on that pool stopped: what the data lacks now is variety, not volume.',
    ],
  },
  {
    id: 'status',
    label: 'Where it stands',
    title: 'Careful by design.',
    videos: [19],
    body: [
      'Drishti would rather ask a teacher than fail a correct circuit or pass a wrong one. On 263 development photos, **no correct circuit was failed**. In October 2026 every one of those photos still went to a teacher for review, because the image stages could not yet place enough pins to decide on their own. The rules and the safety gate are ready; the work left is in perception, and the fine-tuned detector and the M12b wire model are the latest steps there.',
    ],
  },
];
