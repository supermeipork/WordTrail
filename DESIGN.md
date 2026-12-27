---
name: WordTrail
description: A bilingual vocabulary workbook set like an illustrated dictionary.
colors:
  paper: "#faf7ef"
  ink: "#192738"
  text: "#313c48"
  muted: "#545b60"
  hair: "#c4c0b5"
  edge: "#aba89e"
  line: "#d6d1c5"
  faint: "#f4efe5"
  hover: "#eee7d9"
  red: "#9b2a35"
  deep: "#7b1e2b"
  light: "#f6e9e5"
  right: "#20644c"
  right-wash: "#e7efe5"
  wrong: "#a12b31"
  warning: "#935318"
  paper-night: "#191e24"
  ink-night: "#f3eee4"
  text-night: "#e3e0d8"
  muted-night: "#bbbcb9"
  hair-night: "#53595f"
  edge-night: "#6d7379"
  line-night: "#454c55"
  faint-night: "#222a32"
  hover-night: "#303841"
  red-night: "#eda5a3"
  deep-night: "#ffd3c9"
  light-night: "#40272b"
  right-night: "#91d1ae"
  right-wash-night: "#1c3631"
  wrong-night: "#f3a7a4"
  warning-night: "#f2c08b"
  choice-ring: "#838580"
  selection: "#e9d2cc"
typography:
  headword:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "96px"
    fontWeight: 425
    lineHeight: 1
    letterSpacing: "-0.026em"
    fontVariation: "'opsz' 52"
  wordmark:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "34px"
    fontWeight: 585
    lineHeight: 1
    letterSpacing: "-0.04em"
  page-title:
    fontFamily: "SongLead, Song, 'Songti SC', STSong, 'Noto Serif CJK SC', 'Source Han Serif SC', serif"
    fontSize: "36px"
    fontWeight: 590
    lineHeight: 1.22
    letterSpacing: "0.035em"
  page-title-en:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "48px"
    fontWeight: 530
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  pronunciation:
    fontFamily: "Classic, Phonetic, 'Times New Roman', serif"
    fontSize: "24px"
    fontWeight: 410
    lineHeight: 1.1
    letterSpacing: "0.025em"
  part-of-speech:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "22px"
    fontWeight: 485
    lineHeight: 1
  answer-letter:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "26px"
    fontWeight: 460
    lineHeight: 1
    letterSpacing: "0em"
  answer:
    fontFamily: "SongLead, Song, 'Songti SC', STSong, 'Noto Serif CJK SC', 'Source Han Serif SC', serif"
    fontSize: "20px"
    fontWeight: 565
    lineHeight: 1.4
    letterSpacing: "0.045em"
  answer-en:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "24px"
    fontWeight: 480
    lineHeight: 1.25
    letterSpacing: "0.006em"
  example:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "21px"
    fontWeight: 450
    lineHeight: 1.35
  caption:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "20px"
    fontWeight: 420
    lineHeight: 1.2
  entry:
    fontFamily: "Folio, 'Times New Roman', serif"
    fontSize: "24px"
    fontWeight: 530
    lineHeight: 1.22
    letterSpacing: "-0.012em"
  definition:
    fontFamily: "SongLead, Song, 'Songti SC', STSong, 'Noto Serif CJK SC', 'Source Han Serif SC', serif"
    fontSize: "16px"
    fontWeight: 550
    lineHeight: 1.65
    letterSpacing: "0.02em"
  body:
    fontFamily: "Hei, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 450
    lineHeight: 1.5
  action:
    fontFamily: "Hei, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: "0.94rem"
    fontWeight: 550
    lineHeight: 1.5
    letterSpacing: "0.03em"
  navigation:
    fontFamily: "Hei, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 450
    lineHeight: 1.5
    letterSpacing: "0.03em"
  counter:
    fontFamily: "Classic, Phonetic, 'Times New Roman', serif"
    fontSize: "20px"
    fontWeight: 440
    lineHeight: 1
    letterSpacing: "0.03em"
rounded:
  control: "3px"
  dialog: "4px"
  switch: "30px"
  circle: "50%"
spacing:
  icon: "9px"
  controls: "12px"
  pronunciation: "17px"
  toolbar: "22px"
  answer: "31px"
  answer-phone: "19px"
  section: "42px"
  navigation: "48px"
  prompt: "53px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 19px"
  button-primary-hover:
    backgroundColor: "{colors.deep}"
    textColor: "{colors.paper}"
  button-secondary:
    textColor: "{colors.red}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 19px"
  button-secondary-hover:
    backgroundColor: "{colors.light}"
  button-danger:
    backgroundColor: "{colors.wrong}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 19px"
  button-danger-hover:
    backgroundColor: "{colors.deep}"
    textColor: "{colors.paper}"
  button-plain:
    textColor: "{colors.text}"
  navigation:
    textColor: "{colors.ink}"
    typography: "{typography.navigation}"
  navigation-current:
    textColor: "{colors.red}"
  search:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    height: "44px"
    padding: "8px 38px 8px 42px"
    rounded: "{rounded.control}"
  segments:
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
  segment-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "7px 12px"
  speaker:
    textColor: "{colors.red}"
    size: "40px"
    rounded: "{rounded.circle}"
  speaker-playing:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
  answer:
    textColor: "{colors.ink}"
    typography: "{typography.answer}"
    padding: "8px 5px 8px 4px"
    width: "100%"
  answer-hover:
    backgroundColor: "{colors.faint}"
  answer-correct:
    backgroundColor: "{colors.right-wash}"
    textColor: "{colors.ink}"
  answer-incorrect:
    backgroundColor: "{colors.light}"
    textColor: "{colors.ink}"
  counter:
    typography: "{typography.counter}"
    textColor: "{colors.muted}"
  dialog:
    width: "508px"
    rounded: "{rounded.dialog}"
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.dialog}"
    padding: "11px 21px"
---

# Design System: WordTrail

## Overview

**Folio**

An open illustrated dictionary gives each word room to be read, pronounced and remembered. The English headword and the engraved plate share the page. A short italic caption connects them. For *abundant*, a split pomegranate reveals its seeds beside the phrase “An abundant harvest”.

Chinese definitions carry the weight of the answer. Instructions, study controls and progress sit in a quieter sans serif. A learner can read a correction in the same place they made their choice, with the original options still visible.

**Key Characteristics**

- Blue-black type, ivory paper and carmine details
- A single engraved subject with fine hatching and selective color
- Separate voices for English words, Chinese meanings and controls
- Ruled lists with feedback in place

## Colors

The day palette takes its red from the open-book mark and the fruit in the first plate. Night mode reverses the paper and ink values and softens red to rose. Each `-night` token supplies the same CSS property under `[data-theme='dark']`.

### Primary

- **Carmine** marks the current location, action, part of speech, choice letter and highlighted word. Deep carmine fills a hovered primary action. The pale rose wash supports outlined controls and incorrect answers.

**Answer feedback.** Pair a correction with an explicit status and a check or cross. Carmine also marks ordinary actions, so a red letter alone cannot identify a mistake.

### Secondary

- **Pine** marks correct answers and mastered words. A green wash covers the correct row.
- **Correction red** fills the incorrect choice marker and the destructive confirmation button. **Ochre** identifies due and missed words in study lists.

### Neutral

- **Ivory and blue-black** form the page, main type and bounding rules. Use text and muted ink for secondary explanations, transcriptions and placeholders.
- **Hairlines** divide answers. Lighter lines divide list entries, while the stronger edge outlines fields. Faint paper shades hints and hover states. The hover shade deepens a selected picker row.
- Empty choice circles retain their gray outline in both themes. Selected text uses blue-black on pale rose.

## Typography

Newsreader uses the local name Folio, including a separate italic face. EB Garamond supplies Classic and Phonetic for IPA and session figures. SongLead and Song are subsets of Noto Serif SC. Hei is Noto Sans SC. The family stacks in the tokens provide fallbacks for each script.

### Hierarchy

- **Headword.** The large English entry is the only 96px role. Its optical size is 52. The wordmark uses a tighter, heavier cut. Study titles switch between Song for Chinese and Folio for English.
- **Reading.** Chinese answer rows use an open Song setting. English alternatives use a slightly larger upright Folio. Reserve Folio italics for letters, parts of speech and plate captions. In bilingual examples, put the English sentence first and the muted translation immediately below it.
- **Controls.** Use Hei for instructions, buttons and links. Tabular figures keep counts stable. The session counter uses lining tabular numerals and gives the current question more weight.
- **Long headwords.** Measure the word again when fonts load or its container changes. Shrink only the word that exceeds its available width and keep it on one line.

## Layout

The centered header spans up to 1470px with outer margins of `min(5.833vw, 96px)`. The practice spread spans up to 1072px. At full width the exercise occupies 534px, with a 101px gap and a 437px plate. The plate anchors to the right so a hint or explanation can extend the answer column independently. Focus mode hides navigation and art and centers the exercise within 610px.

At 1140px and below, margins become 4.8vw and the spread uses 53% for the exercise and 40% for the illustration. At tablet widths, controls shorten before the answer text gives up space. Short desktops tighten vertical spacing at 829px and 700px of height.

At 760px and below, center one column up to 570px wide with margins of `clamp(18px, 5.9vw, 40px)`. Set the plate beside the prompt, then place its caption and bookmark above the full-width answers. Pin navigation to the bottom and reserve its height plus the safe area. Mobile layouts compress again at heights of 799px and 675px. At widths up to 369px the margins settle at 16px.

Library, notebook and progress pages share a 968px workspace. The list aligns word, meaning and study status in columns. On phones the meaning moves below the word. At 630px and below, filters wrap and the list hides the IPA transcription. Keep the pronunciation button available.

## Elevation & Depth

Page sections share one paper surface. Thin horizontal rules establish reading order. Hints and answer states use a change of tone. A modal dialog has a separate sheet of paper and a dimmed, softly blurred backdrop.

### Shadow Vocabulary

- **Dialog.** Use `0 18px 56px #1b1b2133` by day and `0 24px 76px #050a0e66` by night. The backdrop uses `rgb(23 28 34 / 33%)` with 3px blur.
- **Switch.** The movable thumb casts a small `0 2px 4px #1c3d491a` shadow.

## Shapes

Keep lists square and continuous. Frame the answers with 1px rules and use lighter rules between rows. Buttons and fields have 3px corners. Dialogs and brief status messages use 4px corners. Circles distinguish playback and choice markers. Use stroke icons at 1.55 units and stronger check or cross strokes at 2.4 units inside the small answer circles.

## Components

### Engraved plate

Use a single subject from `public/art`, contained at the 437∶546 plate proportion. Multiply its fine lines into the day paper. At night the filtered, inverted plate uses screen blending. Below the engraving, separate the figure number from its italic phrase with a short rule. The plate enters over 280ms with a 3px rise.

Keep each authored pair together, even when two consecutive words use the same illustration. Otherwise use a related subject when available. For an entry without a subject, rotate among book, quill, letters and watch. A short English phrase may accompany the visible word. If no phrase fits, use the subject title or the exam and part of speech. While the answer is hidden, check the caption for the word and fall back to a neutral label.

### Answer and feedback

Four full-width buttons form a ruled list. At full desktop size each row has a 74px minimum height, an italic letter, a 31px gap, a wrapping definition and a 19px circle at the far edge. Standard phone rows use a 70px minimum, a 19px gap and a 17px circle. Hover lightly tints the row and outlines the circle in carmine.

After a choice, disable the rows at full contrast. Mark the correct definition and any wrong choice separately. Reveal the explanation over 200ms below the list, with details and the next action at the end. An unknown answer gets its own review status. Spelling places a borderless input between the same outer rules and disables submission until the field contains text.

### Navigation and progress

The header pairs the open-book mark with WordTrail. The active desktop link has a 3px underline. On phones a 2px line sits above the current tab. Apply the same desktop underline to selected study tabs. The segmented question counter opens session history. Compact layouts preserve its numbers when the graphic disappears.

### Buttons and fields

Primary, outlined and destructive buttons share a 44px minimum height. Use the outlined style for an alternative action and the destructive fill for clearing records. Disabled primary and outlined actions retain 48% opacity. Plain actions turn carmine on hover. Search leaves room for a leading magnifier and a trailing clear control. The search field and selects use a full edge outline.

Use a 2px carmine keyboard outline with 4px clearance. Move the outline 2px inside answer rows so adjacent rules stay visible. Honor reduced motion by removing animations, transitions and smooth scrolling.

### Pronunciation and saving

The outlined speaker becomes solid carmine with waveform strokes during playback. The larger listening prompt gives playback a 70px circle on desktop and 60px on phones. A filled carmine bookmark indicates a saved word. Keep the accessible label and pressed state synchronized. A brief inverse-color message confirms the change.

### Dialogs and settings

Use native dialogs with a sticky ruled title, a close button and a scrolling paper interior. The standard sheet is 508px wide, with 30px side padding that falls to 19px at 560px and below. Open it over 190ms and return focus on close. Use pressed rows for deck and mode choices, adjoining segments for language and appearance, and switches for automatic behaviors.

## Do's and Don'ts

### Do

- **Do** keep the pomegranate and “An abundant harvest” together when the word is visible.
- **Do** use Song for Chinese definitions and Hei for instructions.
- **Do** retain the full answer text and the result symbol after a choice.

### Don't

- **Don't** replace the engravings with cartoon scenery or mascots.
- **Don't** reveal a hidden headword through a caption or control label.
- **Don't** place each answer in a separate elevated card.
