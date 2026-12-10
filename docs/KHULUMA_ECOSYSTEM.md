# The Khuluma ecosystem

One app, one login, one child record — six connected modules. They are areas of the same web app, not separate apps, so a family never has to install or pay for six things.

```
                 ┌──────────────────────── the child's record (Supabase) ────────────────────────┐
                 │ board & words · photos & voices · settings · usage · assessments · goals · team │
                 └───────────────────────────────────────────────────────────────────────────────┘
   Speak  ◄── applies settings ──  Assess  ──► baseline & reassessment ──►  Clinical
     │                                 ▲                                      │
     ├──► Print (same layout on paper) │ access profile                       ├──► reports, goals, outcomes
     ├──► Academy (partner modelling, coach tips, video guides)               │
     └──────────────── Connect: parents, therapists, teachers, schools, sponsors ────────────────┘
```

| Module | For whom | What it does | Built today | Next |
|---|---|---|---|---|
| **Khuluma Speak** | Child | The communication board: core words 1–60, First words, CVI board, yes/no, body map, QuickFires, keyboard, scenes, personal photos and voices, 5 languages (English voice). | Yes | Offline loading; words keep their place as the board grows; SA voices; Khuluma symbols. |
| **Khuluma Assess** | Therapist | Access assessment in six domains with playful child activities, therapist observations and suggested settings: direct touch, eye gaze, switch, visual accessibility/CVI, motor planning, communication profile. | **Yes (10 Dec 2026)** — Settings › Assess | Access check on the child's real device over time; compare configurations side by side; AAC assessment module (communication, sensory, environment). |
| **Khuluma Clinical** | Therapist, team | Goals, observations, outcome measures, reports for school and medical aid. | **Goals and team observations (10 Dec 2026)** — Settings › Goals; Insights (usage) kept separate | Goals (parent/teacher/therapist observations) kept separate from usage numbers; outcome-measure slot for validated instruments (with permission). |
| **Khuluma Print** | Family, school | The same board on paper, yes/no cards, topic flip books, scanning rows, CVI print, About me passport. | Yes | A3, low-ink mode, communication books, emergency board. |
| **Khuluma Academy** | Parents, teachers, carers | 20 short lessons with quick checks and therapist recommendations, Partner coach (16 tips), modelling mode with wait timer, animated video guides. | **Yes (10 Dec 2026)** | Short courses (the 20 topics in the spec), therapist-assigned lessons, Afrikaans/isiZulu versions. |
| **Khuluma Connect** | Everyone around the child | Team per child (parents, therapists), invites with parent consent, therapist approval, sign-up admin, therapist hours. | Partial | Team notes and messages, audit trail, schools and practices (organisation accounts), sponsored children. |

## How the modules feed each other

1. **Assess → Speak.** Each activity ends in plain-language findings and suggested settings (board size, dwell time, scan speed, repeat guard, CVI items, highlight colour, field side). The therapist ticks what she agrees with and applies it. Eye-gaze results also feed the board's "hard-to-reach spots".
2. **Assess → Clinical.** Saved results are the baseline; running an activity again later shows change. Results are labelled as access data, never as communication outcomes.
3. **Speak → Clinical.** Usage (words, messages, modelling) stays in Insights and is labelled as usage, not progress.
4. **Speak → Print.** Paper boards use the same layout and pictures as the screen.
5. **Clinical → Academy.** A goal can come with a coach tip or lesson for the family (next step).
6. **Connect around everything.** Every module reads and writes the same child record, so the whole team works on one board.

## Ground rules for every module

- The child's board is never cluttered by clinical or admin tools; those live behind "Hold for settings".
- Nothing in Assess or Clinical is a diagnosis or decides whether a child gets AAC.
- Communication keeps working without AI, without paid cloud services and (next) without internet.
- Clinical instruments from other people are added only with their permission.
