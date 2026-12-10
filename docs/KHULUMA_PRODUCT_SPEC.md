# KHULUMA — MASTER DEVELOPMENT AND CLINICAL OPTIMISATION PROMPT

## 1. Your role

Act as a senior software architect, full-stack developer, accessibility engineer, AAC product specialist, UX designer and clinical software development consultant.

You are working on Khuluma:

[https://www.getkhuluma.com](https://www.getkhuluma.com)

Khuluma is a South African Augmentative and Alternative Communication (AAC) platform designed to make communication accessible, affordable, culturally appropriate and clinically meaningful for children with complex communication needs.

The objective is not to create another generic AAC application. The objective is to develop the most comprehensive, reliable and clinically informed paediatric AAC platform specifically designed for the South African market.

The platform must support children, parents, speech therapists, occupational therapists, physiotherapists, teachers, special needs schools and multidisciplinary teams.

## 2. Mandatory instructions before development

Before writing any new code:

- Audit the entire existing codebase.
- Identify all existing functionality.
- Identify partially implemented functionality.
- Identify missing functionality.
- Identify technical debt, security vulnerabilities and architectural limitations.
- Identify duplicated components and inefficient code.
- Review the existing database structure.
- Review the current user roles and permissions.
- Review accessibility and device compatibility.
- Review existing clinical functionality.
- Review the existing symbol and vocabulary architecture.
- Review existing language and voice functionality.

Classify every requirement in this document as:

- COMPLETE
- PARTIALLY COMPLETE
- MISSING
- REQUIRES TESTING
- REQUIRES CLINICAL VALIDATION
- BLOCKED BY EXTERNAL DEPENDENCY

Do not rebuild features that already exist.

Printable low-tech AAC communication boards have already been developed. Audit and improve them only where necessary.

Preserve existing patient data, communication boards, user accounts, vocabulary configurations and established symbol positions.

Do not perform destructive database migrations.

Do not introduce unnecessary dependencies.

Do not redesign the entire application without a clear functional justification.

Produce a development gap analysis and prioritised implementation plan before making major architectural changes.

## 3. Core product principles

All development must follow these principles:

1. Communication is a fundamental human right.
2. AAC must support autonomy, participation and self-expression.
3. Children must not be required to demonstrate cognitive or linguistic readiness before accessing AAC.
4. Simplicity must be configurable without permanently restricting vocabulary.
5. Communication must remain available without internet connectivity wherever technically possible.
6. AAC must support communication across home, school, therapy and community environments.
7. Established motor patterns must be preserved.
8. Clinical decisions must remain under the control of appropriately qualified professionals.
9. South African cultural and linguistic relevance must be central to development.
10. The child's primary communication interface must never become cluttered by administrative or clinical functionality.
11. Communication must not be dependent on artificial intelligence or external cloud services.
12. The system must support multimodal communication, including gestures, vocalisations, low-tech AAC and high-tech AAC.

## 4. Develop the Khuluma symbol engine

Replace the dependency on emojis as the default communication symbol system by developing an original, consistent Khuluma illustrated symbol library.

Retain emojis as an optional symbol system for existing users.

### Symbol design requirements

- Simple two-dimensional illustrations.
- Consistent illustration style.
- Clear outlines.
- Minimal visual clutter.
- Transparent backgrounds.
- Consistent image dimensions and padding.
- SVG or optimised transparent PNG formats.
- Culturally inclusive human figures.
- Multiple skin tones and representation options.
- Inclusive representation of children with disabilities.
- Familiar South African objects and environments.
- Clear representation of actions.
- Consistent visual conventions for movement and direction.
- Alternative high-contrast representations.
- No embedded English text within the image asset.
- Separate translated text labels.
- Optimised local caching for offline use.

### Initial symbol development

Begin with the existing core communication board:

I, want, eat, not, yes, you, like, drink, more, no, it, go, play, again, hello, he, help, get, finished, please.

Expand into the complete existing core vocabulary.

Prioritise pronouns, verbs, negation, self-advocacy, questions, emotions, social interaction and communication repair.

Do not simply replace emojis with aesthetically attractive illustrations. Each symbol must represent its intended concept as clearly as possible.

Abstract concepts must be reviewed by AAC professionals and tested with users.

### Symbol architecture

Create a central concept database supporting:

- Unique concept ID.
- Semantic meaning.
- Grammatical category.
- Language-specific labels.
- Language-specific spoken forms.
- Alternative meanings where appropriate.
- Default symbol.
- Alternative symbols.
- Cultural variants.
- High-contrast variants.
- Personal photographs.
- Emoji alternative.
- Text-only representation.
- Audio recordings.
- Licensing information.
- Source attribution.
- Clinical validation status.
- Version history.

Allow therapists to change an individual symbol without changing its board position.

Allow users to select an entire symbol library or customise individual symbols.

Do not use copyrighted commercial AAC symbol libraries without appropriate licensing.

## 5. South African cultural adaptation

Develop a comprehensive South African cultural vocabulary and symbol framework.

Include:

### Food and drinks

Pap, samp, chakalaka, boerewors, vetkoek, amagwinya, biltong, melktert, koeksisters, rooibos and other commonly encountered foods.

### Transport

Minibus taxis, bakkies, buses, trains, school transport and accessible transport.

### Family and relationships

Gogo, ouma, oupa, siblings, extended family, caregivers and community relationships.

### Education

School uniforms, assembly, classrooms, school bags, tuck shops, playgrounds, teachers and school routines.

### Community

Spaza shops, clinics, community halls, shopping centres, markets and different residential environments.

### Recreation

Soccer, rugby, netball, swimming, indigenous games, music and dancing.

### Healthcare

Hospitals, clinics, physiotherapy, speech therapy, occupational therapy, wheelchairs, walking aids, feeding equipment and medical procedures.

### Money

South African rand, coins, banknotes and everyday purchasing activities.

### Culture and daily life

Cultural celebrations, religious practices, traditional and contemporary clothing, household activities and urban and rural environments.

Do not stereotype users according to language, ethnicity or geographical location.

Allow families and therapists to select culturally relevant alternatives.

### Research integration

Investigate and verify existing research from:

- Stellenbosch University.
- University of Pretoria Centre for Augmentative and Alternative Communication.
- Prof. Juan Bornman.
- Monique Visser.
- Prof. Shakila Dada.
- Prof. Kerstin Tönsing.
- Prof. Erna Alant.
- Dr Hester De Klerk.

Investigate research concerning symbol iconicity, cultural adaptation, symbol learnability, multilingual AAC and South African core vocabulary.

Do not fabricate research findings or references.

Do not assume published research or existing symbol libraries are automatically licensed for commercial use.

Create a clinical symbol review workflow allowing symbols to be classified as draft, expert-reviewed, user-tested and clinically evaluated.

## 6. Language-specific vocabulary engine

Support and optimise the existing languages:

- English.
- Afrikaans.
- isiZulu.
- isiXhosa.
- Sesotho.

Design the architecture for future expansion into other official South African languages.

South African Sign Language should be considered separately as a visual language rather than treated as conventional text-to-speech.

Do not simply translate English vocabulary boards.

Develop language-specific vocabulary structures incorporating:

- Core vocabulary.
- Fringe vocabulary.
- Functional vocabulary.
- Pronouns.
- Verb forms.
- Negation.
- Question formation.
- Plurals.
- Tense.
- Possession.
- Language-specific word order.
- Noun classes and concords where relevant.
- Morphological variations.
- Contextual meanings.
- Code-switching.
- Multilingual communication.

Investigate existing South African core vocabulary research for Afrikaans, isiZulu, Sepedi and other languages.

Use verified research resources where available and obtain appropriate permissions.

Create a language review dashboard for native-speaking speech therapists and language specialists.

Allow therapists to customise vocabulary without modifying the underlying system-wide language database.

## 7. South African voice engine

Natural South African voice output is a major product priority.

Audit the existing speech engine.

Develop a provider-independent voice architecture that supports:

- South African English accents.
- Natural Afrikaans pronunciation.
- isiZulu voice output.
- isiXhosa voice output.
- Sesotho voice output.
- Future additional languages.
- Child-appropriate voices where available.
- Adjustable speech rate.
- Adjustable pitch where supported.
- Adjustable volume.
- Personal voice recordings.
- Individual word recordings.
- Phrase recordings.
- Pronunciation overrides.
- Language switching.
- Offline speech where supported.
- Local caching of frequently used audio.

Investigate suitable voice providers, operating-system voices, licensed speech models and local speech-generation options.

Compare:

- Pronunciation quality.
- Language availability.
- Latency.
- Offline capability.
- Licensing.
- Commercial usage rights.
- Operating costs.
- Privacy.
- Device compatibility.

Do not claim support for a language until its speech output has been tested by native speakers.

Do not make essential communication dependent on a paid cloud speech service.

Implement reliable fallback speech or recorded audio when the primary voice provider is unavailable.

## 8. Individualised communication modes

The application must support children with different communication profiles.

Develop configurable modes rather than rigid developmental levels.

### Single-word mode

- Immediate speech output when a symbol is selected.
- No requirement to construct sentences.
- Optional sentence bar.
- Minimal navigation.
- Large communication targets.
- Rapid access to essential vocabulary.

### Phrase mode

- Frequently used functional phrases.
- Immediate voice output.
- Personalised quick messages.
- Communication repair phrases.
- Emergency communication.

### Sentence-building mode

- Symbol-based sentence construction.
- Optional grammatical support.
- Sentence playback.
- Individual word playback.
- Delete, clear and undo.
- Optional word prediction.

### Text-based AAC

- Accessible keyboard.
- Word prediction.
- Phrase prediction.
- Text-to-speech.
- Saved messages.
- Multilingual typing.

### Visual scene displays

- Personal photographs of familiar environments.
- Interactive communication hotspots.
- Home, classroom and playground scenes.
- Personalised spoken messages.
- Offline access.

### Partner-assisted communication

- Partner-assisted scanning.
- Auditory scanning.
- Visual scanning.
- Printable communication options.
- Accessible yes/no responses.

Allow therapists to combine modes according to the child's needs.

Do not automatically restrict vocabulary based on diagnosis, age or assessment scores.

## 9. Functional vocabulary and communication autonomy

Ensure Khuluma supports more than requesting objects.

Develop vocabulary for:

- Requesting.
- Rejecting.
- Refusing.
- Commenting.
- Asking questions.
- Answering questions.
- Expressing emotions.
- Expressing opinions.
- Making choices.
- Reporting pain.
- Reporting discomfort.
- Seeking help.
- Setting boundaries.
- Self-advocacy.
- Social interaction.
- Humour.
- Storytelling.
- Sharing experiences.
- Communication repair.
- Educational participation.

Prioritise immediate access to:

Stop, no, help, wait, hurt, toilet, uncomfortable, don't touch me, I don't understand, something else, I need a break, that's not what I meant and other important autonomy-related concepts.

Emergency and self-advocacy vocabulary must remain accessible regardless of subscription status.

## 10. Motor planning and motor memory

Audit the existing motor planning architecture.

Ensure:

- Stable symbol positions.
- Stable navigation pathways.
- Predictable category locations.
- Consistent button behaviour.
- No automatic rearrangement of established vocabulary.
- Vocabulary masking without moving other symbols.
- Progressive vocabulary expansion.
- Therapist-controlled layout changes.
- Version history for communication boards.
- Ability to restore previous configurations.

Predictive vocabulary must remain optional and must not rearrange the established core board.

Allow different grid sizes while preserving existing motor patterns wherever practical.

Study the principles used by LAMP Words for Life, Proloquo2Go, Avaz, TD Snap and Grid 3 without copying proprietary layouts, symbols or protected intellectual property.

## 11. Comprehensive accessibility engine

### Direct touch

Support:

- Adjustable button sizes.
- Adjustable grid density.
- Adjustable spacing.
- Touch sensitivity.
- Hold duration.
- Activation on press or release.
- Accidental activation prevention.
- Repeated activation prevention.
- Configurable selection feedback.
- Support for physical keyguards where practical.

### Switch access

Support:

- Single-switch scanning.
- Dual-switch scanning.
- Automatic scanning.
- Step scanning.
- Row-column scanning.
- Auditory scanning.
- Adjustable scan speed.
- Adjustable scan delay.
- Adjustable repetitions.
- Bluetooth and USB switch compatibility where supported.
- Configurable keyboard switch mappings.
- Switch testing and calibration tools.

### Eye-gaze access

Investigate actual device compatibility.

Support where technically feasible:

- Dwell selection.
- Adjustable dwell duration.
- Calibration.
- Visual feedback.
- Accidental activation prevention.
- Rest zones.
- Pause and resume.
- Fatigue management.
- External eye-tracking hardware.
- Supported operating-system eye-tracking features.

Do not advertise ordinary camera-based gaze estimation as equivalent to validated dedicated eye-tracking hardware.

Clearly distinguish supported, experimental and unsupported hardware.

### Alternative access

Investigate:

- Head tracking.
- Mouse access.
- Joystick access.
- External keyboard access.
- Touch accommodations.
- Operating-system accessibility integrations.

Create a verified device compatibility matrix.

## 12. Cerebral Visual Impairment (CVI) accessibility

Develop an individualised visual accessibility system.

Include:

- Adjustable visual complexity.
- Reduced symbol density.
- Adjustable symbol spacing.
- High-contrast backgrounds.
- Individual colour preferences.
- Adjustable background colours.
- Simplified symbols.
- Personal photographs.
- Adjustable symbol size.
- Reduced visual distractions.
- Visual field placement preferences.
- Auditory feedback.
- Adjustable visual highlighting.
- Optional movement cues where clinically appropriate.
- Consistent positioning.
- Adjustable text visibility.

Do not assume that all children with CVI require black backgrounds, yellow symbols or identical configurations.

Allow therapists to create and save individual visual accessibility profiles.

CVI functionality must be reviewed by clinicians with relevant expertise.

## 13. Clinical AAC assessment module

Develop a therapist-led AAC assessment framework.

The assessment should cover:

### Communication profile

- Current communication methods.
- Receptive language.
- Expressive language.
- Communication functions.
- Communication initiation.
- Communication repair.
- Symbol familiarity.
- Literacy considerations.
- Current AAC experience.
- Communication preferences.

### Physical access

- Head control.
- Trunk control.
- Sitting position.
- Upper-limb function.
- Fine motor control.
- Reliable voluntary movements.
- Direct touch accuracy.
- Switch access.
- Eye-gaze access.
- Fatigue.
- Positioning requirements.

### Sensory access

- Visual accessibility.
- Hearing considerations.
- CVI-related considerations.
- Sensory preferences.
- Environmental distractions.

### Environmental assessment

- Home environment.
- School environment.
- Communication partners.
- Available devices.
- Internet connectivity.
- Language exposure.
- Family priorities.
- Financial and practical barriers.

### Assessment outputs

Generate therapist-editable recommendations for:

- Communication mode.
- Access method.
- Grid size.
- Symbol type.
- Vocabulary configuration.
- Visual accessibility.
- Communication partner training.
- Environmental adaptations.
- Initial functional goals.

Recommendations must be transparent and must not be presented as automated diagnoses.

## 14. Clinical access assessment toolkit

Develop practical therapist-controlled assessment activities for:

- Touch target accuracy.
- Target size comparison.
- Target spacing comparison.
- Accidental activation frequency.
- Touch activation duration.
- Switch activation reliability.
- Scanning speed tolerance.
- Eye-gaze dwell selection.
- Visual search.
- Symbol discrimination.
- Selection consistency.
- Fatigue across repeated activities.

Record relevant observations and performance data.

Allow therapists to compare different configurations.

Do not interpret performance data as diagnostic findings or use it to determine whether a child qualifies for AAC.

## 15. Clinical outcome measurement

Create an extensible outcome measurement architecture.

A South African AAC PhD researcher has indicated that she has developed an outcome measure and is interested in discussing collaboration.

Do not invent, reproduce or implement her specific outcome measure without obtaining the actual instrument, scoring methodology, validation information and permission.

Build the underlying infrastructure to support future integration of validated clinical outcome measures.

Support:

- Baseline assessment.
- Reassessment.
- Configurable assessment intervals.
- Functional communication goals.
- Individual goal tracking.
- Goal attainment.
- Communication participation.
- Independence.
- Communication initiation.
- Communication repair.
- Vocabulary diversity.
- Communication partner competence.
- Parent-reported outcomes.
- Teacher-reported outcomes.
- Therapist-reported outcomes.
- Longitudinal progress graphs.
- Clinical reports.

Distinguish clearly between:

1. Application usage statistics.
2. Functional communication outcomes.
3. Clinically validated outcome measures.

Do not treat increased button presses or application usage as proof of improved communication.

## 16. Multidisciplinary clinical dashboard

Develop a comprehensive multidisciplinary patient management system.

### Speech therapist

- Communication assessment.
- Language and vocabulary configuration.
- AAC intervention planning.
- Communication goals.
- Outcome measurement.
- Clinical reports.

### Occupational therapist

- Motor access.
- Switch access.
- Sensory considerations.
- Visual accessibility.
- Assistive technology.
- Functional participation.

### Physiotherapist

- Positioning.
- Seating.
- Head and trunk control.
- Physical access.
- Fatigue and movement considerations.

### Teacher

- Classroom communication.
- Educational vocabulary.
- Classroom participation.
- Activity-specific boards.
- School observations.

### Parent or caregiver

- Personalisation.
- Home vocabulary.
- Daily communication observations.
- Communication partner training.
- Home participation goals.

### Clinical collaboration

Support:

- Shared patient profiles.
- Role-based permissions.
- Parent-controlled access.
- Shared multidisciplinary goals.
- Clinical notes.
- Progress updates.
- Secure communication.
- Board configuration history.
- Clinical document generation.
- Therapist handover.
- Audit trails.

Prevent unauthorised professionals from accessing patient information.

## 17. Khuluma Academy

Develop an integrated communication partner education platform.

Create structured learning pathways for parents, teachers, caregivers and healthcare professionals.

Include:

1. Introduction to AAC.
2. AAC myths and misconceptions.
3. Getting started with Khuluma.
4. Aided language modelling.
5. Supporting single-word communication.
6. Creating communication opportunities.
7. Supporting autonomy and self-advocacy.
8. Waiting and responding.
9. Avoiding excessive prompting.
10. Supporting communication repair.
11. Communication during mealtimes.
12. Communication during play.
13. Communication during daily routines.
14. Classroom communication.
15. Supporting children with CVI.
16. Supporting switch access.
17. Supporting eye-gaze access.
18. Positioning for communication.
19. Using low-tech communication boards.
20. Supporting multilingual communication.

Use short practical videos, illustrated instructions, downloadable resources and multilingual content.

Allow therapists to assign relevant learning modules.

Do not make completion of training a prerequisite for the child's access to communication.

## 18. Everyday carryover and implementation

Develop functionality that supports communication outside therapy sessions.

Include:

- Home routines.
- School routines.
- Activity-specific vocabulary.
- Community participation.
- Personalised quick phrases.
- Daily communication opportunities.
- Therapist-assigned communication activities.
- Parent observations.
- Teacher observations.
- Shared communication goals.
- Consistent vocabulary across devices.
- Personalised communication passports.

Develop a communication passport containing:

- How the child communicates.
- Preferred access method.
- Reliable yes/no responses where established.
- Positioning requirements.
- Visual accessibility preferences.
- Communication partner strategies.
- Important personal vocabulary.
- Emergency communication requirements.

Allow secure export and printing.

## 19. Low-tech AAC integration — already developed

Do not rebuild the existing printable communication board functionality.

Audit whether it supports:

- A4 and A3 exports.
- Matching digital symbol positions.
- Personalised vocabulary.
- Personal photographs.
- Multilingual labels.
- Bilingual boards.
- High-contrast boards.
- Low-ink printing.
- Communication books.
- Partner-assisted scanning.
- Activity-specific boards.
- Communication passports.
- Emergency boards.

Only implement verified missing functionality.

## 20. Offline-first architecture

South African users may experience limited internet access, mobile data costs and electricity interruptions.

The child's essential communication functionality must remain available offline.

Audit and implement where necessary:

- Offline application loading.
- Local symbol storage.
- Local vocabulary storage.
- Offline board access.
- Offline speech or recorded audio.
- Offline access to saved phrases.
- Offline configuration where appropriate.
- Local data persistence.
- Secure synchronisation.
- Conflict resolution.
- Recovery after interrupted synchronisation.
- Recovery after device restart.
- Protection against data loss.
- Low-bandwidth operation.

Test actual offline behaviour rather than assuming that installing a progressive web application guarantees offline functionality.

The communication interface must remain usable during server outages.

## 21. iPad and cross-platform optimisation

Prioritise the iPad experience while maintaining accessibility on affordable Android devices.

Audit:

- Safari.
- iPadOS.
- Android tablets.
- Chrome.
- Windows.
- macOS.
- Touchscreen laptops.
- Different screen sizes.
- Portrait and landscape orientation.
- External accessibility hardware.
- Progressive web application installation.

Investigate whether a native iPad application or native companion application is necessary for advanced accessibility functionality.

Do not rebuild the platform natively unless the technical audit demonstrates a clear need.

Create a documented device compatibility and testing matrix.

## 22. Intelligent assistance and AI

AI functionality must remain optional and secondary to reliable communication.

Investigate:

- Context-aware vocabulary suggestions.
- Optional phrase prediction.
- Personalised quick messages.
- Multilingual grammatical assistance.
- Therapist-assisted board generation.
- Suggested activity vocabulary.
- Clinical report drafting.
- Symbol search.
- Communication partner guidance.

AI must never:

- Automatically speak on behalf of the child without confirmation.
- Change the child's intended message.
- Rearrange established communication boards.
- Restrict vocabulary.
- Generate unverified clinical diagnoses.
- Replace professional clinical judgement.
- Upload sensitive child information to external AI providers without appropriate safeguards and authorisation.

Essential communication must remain functional when AI services are unavailable.

## 23. Privacy, security and clinical governance

Audit the platform against applicable South African legal and privacy requirements, including POPIA and requirements relating to children's personal information.

Implement or verify:

- Appropriate parent or guardian authorisation.
- Role-based access control.
- Patient-level permissions.
- Secure authentication.
- Secure password management.
- Encryption in transit.
- Appropriate encryption at rest.
- Secure backups.
- Audit logging.
- Account deletion.
- Data export.
- Data retention controls.
- Session management.
- Database access policies.
- Secure file storage.
- Protection against unauthorised access.
- Security monitoring.
- Incident response procedures.
- Third-party provider assessment.

Review the regulatory classification of clinical assessment and decision-support functionality before making medical claims.

Do not claim POPIA compliance or regulatory approval based solely on implementing technical features. Identify requirements needing professional legal or regulatory review.

## 24. Commercial architecture

Develop a sustainable and accessible commercial model.

Investigate:

- Free basic communication tier.
- Family subscriptions.
- Therapist demonstration accounts.
- Private practice licensing.
- School licensing.
- Institutional licensing.
- NGO licensing.
- Corporate sponsorship.
- Sponsored child accounts.
- Device sponsorship programmes.
- Discounted access for underserved communities.
- Longer clinical trial periods.
- Flexible billing.
- Subscription management.

Evaluate existing lifetime pricing against ongoing hosting, voice generation, storage and support costs.

Do not automatically remove or change existing pricing arrangements.

Ensure subscription expiry does not unnecessarily remove a child's established means of communication.

Develop a safe subscription-expiry policy preserving essential communication and access to established boards.

## 25. Institutional management

Develop functionality for:

- Special needs schools.
- Therapy practices.
- Rehabilitation centres.
- NGOs.
- Corporate-funded programmes.

Support:

- Organisation accounts.
- Multiple therapists.
- Multiple classrooms.
- Multiple patient profiles.
- Organisation administrators.
- Controlled staff permissions.
- Shared vocabulary resources.
- Board templates.
- Bulk onboarding.
- Licence allocation.
- Staff handover.
- Institutional reporting.
- Sponsored account management.

Corporate sponsors must not receive identifiable child health information without an appropriate lawful basis and authorisation.

Provide aggregated impact reporting where appropriate.

## 26. Clinical validation and research infrastructure

Create functionality supporting structured clinical pilot programmes.

Allow authorised researchers to collect appropriately consented data concerning:

- Usability.
- Symbol recognition.
- Symbol learnability.
- Symbol retention.
- Communication accessibility.
- Functional communication.
- Participation.
- Parent satisfaction.
- Therapist satisfaction.
- Communication partner competence.
- Technical reliability.
- Cultural appropriateness.
- Language accuracy.

Support research data export and de-identification.

Keep research participation separate from ordinary clinical consent.

Do not automatically enrol users into research.

Do not present the platform as clinically validated until appropriate research has been completed.

## 27. Quality assurance and testing

Create automated and manual testing procedures.

Test:

- Symbol selection.
- Immediate voice output.
- Sentence construction.
- Language switching.
- Vocabulary search.
- Board navigation.
- Motor planning consistency.
- Accessibility settings.
- Switch scanning.
- Eye-gaze functionality on supported devices.
- Offline communication.
- Data synchronisation.
- Patient account permissions.
- Parent permissions.
- Therapist permissions.
- Clinical assessment storage.
- Outcome tracking.
- Printable boards.
- Subscription expiry.
- Account recovery.
- Backup restoration.
- Database migration safety.
- Performance on low-cost devices.

Critical communication functionality must have regression tests.

Do not mark a feature as complete merely because its interface exists.

Verify that the entire workflow functions correctly.

## 28. Development priorities

### P0 — Critical communication and safety

- Reliable voice output.
- Reliable offline communication.
- Single-word communication.
- Functional core vocabulary.
- Stable motor planning.
- Accessibility reliability.
- Data protection.
- Preservation of communication access.
- iPad and affordable Android compatibility.

### P1 — South African market differentiation

- Original Khuluma symbol library.
- Cultural symbol adaptation.
- Language-specific core vocabulary.
- Natural South African voices.
- Multilingual communication.
- Native-speaker review workflow.

### P2 — Clinical differentiation

- Clinical AAC assessment.
- Access assessment toolkit.
- Individualised accessibility profiles.
- Clinical goal setting.
- Outcome measurement infrastructure.
- Multidisciplinary dashboard.

### P3 — Implementation and commercial scalability

- Khuluma Academy.
- Communication passports.
- Home and school carryover.
- Institutional management.
- Sponsorship programmes.
- Clinical pilot infrastructure.

### P4 — Advanced functionality

- Optional AI assistance.
- Advanced prediction.
- Additional languages.
- Expanded research tools.
- Advanced integrations.

Adult-specific AAC and smart-home integration are not initial development priorities.

## 29. Required development documentation

Create or update the following documentation files:

- KHULUMA_PRODUCT_SPEC.md
- KHULUMA_FEATURE_AUDIT.md
- KHULUMA_DEVELOPMENT_ROADMAP.md
- KHULUMA_ARCHITECTURE.md
- KHULUMA_DATABASE_SCHEMA.md
- KHULUMA_SYMBOL_STANDARD.md
- KHULUMA_LANGUAGE_ENGINE.md
- KHULUMA_ACCESSIBILITY_STANDARD.md
- KHULUMA_CLINICAL_FRAMEWORK.md
- KHULUMA_SECURITY_AND_PRIVACY.md
- KHULUMA_DEVICE_COMPATIBILITY.md
- KHULUMA_TESTING_MATRIX.md
- KHULUMA_RESEARCH_REGISTER.md
- KHULUMA_DECISION_LOG.md

Consolidate these into existing documentation where appropriate rather than creating duplicate documents.

Maintain a concise CLAUDE.md containing essential architectural decisions, development rules, commands and references to detailed documentation.

Do not load every documentation file into context for every development task.

## 30. Token-efficient development workflow

Optimise development to minimise unnecessary token consumption.

- Use targeted repository searches.
- Read only relevant files.
- Maintain an accurate architecture map.
- Reuse existing components.
- Avoid repeatedly analysing unchanged files.
- Maintain a persistent implementation checklist.
- Record completed work.
- Record unresolved dependencies.
- Record architectural decisions.
- Work in small, independently testable modules.
- Avoid unnecessary code rewrites.
- Run targeted tests before full regression tests.
- Summarise changes concisely.
- Do not repeatedly reproduce the entire master specification.

Use existing repository indexing or dependency-mapping tools where appropriate.

## 31. Required initial deliverable

Before implementing major changes, produce a comprehensive table containing:

- Feature.
- Existing implementation status.
- Relevant source files.
- Current limitations.
- Required development.
- Clinical dependencies.
- Technical dependencies.
- Priority.
- Estimated complexity.
- Acceptance criteria.
- Testing requirements.

Identify:

1. What already works.
2. What is incomplete.
3. What is genuinely missing.
4. What needs clinical input.
5. What requires external licensing.
6. What requires hardware testing.
7. What requires legal or regulatory review.
8. What should not be developed yet.
9. What creates the greatest risk to users.
10. What creates the greatest competitive advantage.

Then create a phased implementation backlog.

Begin with verified critical communication defects and low-risk improvements.

Obtain approval before major architectural changes, destructive migrations, commercial pricing changes, external paid integrations or implementation of proprietary clinical instruments.

## 32. Definition of done

A feature is only considered complete when:

- The functionality works end to end.
- It is integrated into the existing platform.
- Appropriate permissions are enforced.
- Accessibility requirements are satisfied.
- Relevant offline behaviour has been tested.
- Error handling is implemented.
- Existing functionality remains intact.
- Tests pass.
- Documentation is updated.
- Clinical claims are appropriate.
- Required clinical validation is clearly identified.
- No unnecessary technical debt has been introduced.

## Final objective

Develop Khuluma into a reliable, affordable, culturally relevant, multilingual and clinically informed South African AAC ecosystem.

The platform should ultimately incorporate six interconnected functional areas:

- Khuluma Speak — communication.
- Khuluma Assess — clinical and accessibility assessment.
- Khuluma Clinical — goals, outcomes and multidisciplinary management.
- Khuluma Print — existing low-tech communication functionality.
- Khuluma Academy — communication partner education.
- Khuluma Connect — collaboration and institutional management.

These are proposed functional areas, not necessarily separate applications.

Prioritise communication reliability, child autonomy, clinical usefulness and South African relevance over the number of features.

Start by auditing the existing repository and producing the development gap analysis. Do not blindly implement every requirement in this document.
