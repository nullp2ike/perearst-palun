# Real guides for common GP problems

Source: [ravijuhend.ee](https://ravijuhend.ee/tervishoiuvarav/juhendid), Estonia's approved clinical guides, read on 22.12.2026: 47 for clinicians, 44 for patients. All links below opened that day. Use the clinician guide for "what the GP follows"; patient guides are shorter and easier for players.

Links to individual guides may change when a guide is updated (the number in the address changes), so recheck them before adding them to `src/content/guides.ts`.

## In the game

`src/content/guides.ts` links patients to their guides; the story map lists who has which. These problems are now in the game:

| Problem | Patients |
|---|---|
| Bladder infection | Helin (day 16, APPROVE), Arvi (day 16, REFERRAL) or in his place Triinu (pregnant), Getriin (16) or Leida (78) |
| Low back pain | Ragnar (day 15, REFUSE the MRI), Tarvo (day 29, AMBULANCE) |
| High blood pressure | Kaie (day 15, measure at home first), Viljar (day 19, treat at once) |
| Type 2 diabetes | Andres (day 12 message, only if he got the blood test on day 9), Ursula (day 15 message, just under both limits, REFUSE), Guido (day 28, subsidised Ozempic with diabetes, APPROVE) |
| Child's earache | Emma (day 18, wait), Joonas (day 20, antibiotic: the ear is discharging) or in his place Albert (1 year old, both ears) or Marii (still hurts after 3 days) |
| Vomiting and diarrhoea | Silver (day 11, REFUSE), Rait (day 13, tenth day, REFERRAL for a stool test), Sigrid (day 24, AMBULANCE), Anette (day 25, ninth day with blood, another practice's list, REFERRAL) |
| Blocked nose or sinus infection | Urmet (day 22, REFUSE), Evely (day 25, APPROVE: worse after day 5, fever, one-sided pain) |
| Erysipelas | Helmut (day 24, APPROVE) |
| Tick bite with a red ring | Rita (day 20 message with a photo, APPROVE without a blood test) |
| Migraine or a dangerous headache | Moonika (day 10, REFUSE the scan), Enno (day 18 message, AMBULANCE), Patrik (day 25 message, fever and a stiff neck, AMBULANCE; links to the sepsis guide and the NHS meningitis page) |
| Swollen joints | Alar (day 18, AMBULANCE: one hot joint with fever), Tauri (day 23, no blood test yet, REFERRAL), Aita (day 26 message, E-CONSULT) |
| Health check at 40–65 | Meeli (day 7 message, SCORE2 3%, REFUSE), Gunnar (day 13 message, SCORE2 7%, lifestyle not tried yet, REFUSE), Ülar (day 10 message, SCORE2 17%, APPROVE), Egon (day 26 message, SCORE2 8% → 7% after six months of exercise and diet, APPROVE). At 5–9% the guide says lifestyle first, then consider a statin |
| Irregular heartbeat (atrial fibrillation) | Leili (day 12, ECG and 3 risk points, APPROVE) or in her place Agu (1 point and no bleeding risk, APPROVE), Ahti (day 16 message, normal ECG, REFUSE), Rudolf (day 28 message, 1 risk point and a bleeding ulcer in October, REFUSE). At 1 point the guide says consider a blood thinner, taking the risk of bleeding into account |
| Heart failure | Õnne (day 23, REFERRAL for NT-proBNP), Ervin (day 23 message, 4 kg in two days, AMBULANCE) |
| Sleep apnoea | Koit (day 17, wants sleeping pills, REFERRAL for a sleep study) |
| Animal bite | Mairi (day 27, deep cat bite on the hand, APPROVE), Meinhard (day 27 message, skin not broken, REFUSE) |
| Shingles (no approved guide) | Veiko (day 19, within 72 hours, APPROVE), Heiti (day 20 message, after 5 days, REFUSE), Elfriide (day 21 message, near the eye, REFERRAL) |
| Dizziness (no approved guide; stroke links to Tervisekassa) | Vilma (day 8, positional, REFUSE the scan), Harri (day 28, stroke, AMBULANCE) |
| Quitting smoking | Sulo (day 11, varenicline, APPROVE), Eliise (day 16 message, mild dependence, REFUSE), Teele (day 18 message, pregnant, REFUSE), Lisandra (day 26 message, 17, REFUSE) |
| Low iron (no approved guide) | Uno (day 21, man of 70 with signs of bleeding, REFERRAL), Madli (day 21 message, heavy periods, APPROVE) |
| Osteoporosis | Viivi (day 22, broke a wrist in a small fall, REFERRAL) or in her place Endrik (never broke a bone, but FRAX is high, REFERRAL), Liivika (day 22 message, 27 and healthy, REFUSE the scan) |
| Contraceptive pill (no approved guide) | Jaanika (day 23, migraine with aura, REFUSE) or in her place Diana (smoker of 37, REFUSE), Birgit (day 23 message, no risks, APPROVE) |
| COPD | Olavi (day 25, smoker wants cough syrup, REFERRAL for spirometry) |
| Asthma | Silja (day 29, reliever only, REFUSE and start a preventer), Priidik (day 30 message, severe attack, AMBULANCE) |

### Pages used where there is no approved guide

Each was opened and read on 22.12.2026. The hospital's gallstone, appendix and dizziness pages are about treatment, not diagnosis, and the thyroid page is from its laboratory handbook.

| Topic | Source | Patients |
|---|---|---|
| Heart attack | tervisekassa.ee | everyone with the diagnosis |
| Blood thinners and other medicines (for patients) | ravijuhend.ee | d28-hilja, d29-peeter |
| Shingles | terviseamet.ee | d19-veiko, d20-heiti, d21-elfriide |
| Low iron | kliinikum.ee | d21-uno, d21-madli |
| Lung cancer | kliinikum.ee | d10-eha |
| Gallstones and gallbladder removal | kliinikum.ee | d11-merike |
| Appendicitis and its operation | kliinikum.ee | d19-kuldar |
| Exercises for dizziness | kliinikum.ee | d8-vilma |
| Thyroid blood test (TSH) | kliinikum.ee | d13-eda, d15-eda, d16-ines |
| The contraceptive pill | seksuaaltervis.ee | d23-jaanika, alt23-diana, d23-birgit |
| Carbon monoxide poisoning | kodutuleohutuks.ee | d23-jaan |
| Driver’s health check (Traffic Act) | riigiteataja.ee | d7-heino, d7-margus, d7-sandra, alt7-terje, alt7-loreida, d9-heiki, d15-jaak, alt24-kart, d24-helle (truck, over the 160/100 limit) |
| Firearms health check (Weapons Act) | riigiteataja.ee | d18-arvo, alt18-tanno, d18-hannes, d18-reet, alt18-reet, d20-raul, alt20-kerttu, d24-andres |
| Food handler’s certificate (Communicable Diseases Act) | riigiteataja.ee | d27-oliver, d27-gretel, d27-egle, alt27-liisa, d28-kersti, alt28-lan |

## New patients worth adding

All twelve are done, and so are twelve more topics listed above.

"Guide says" is taken from the guide. "In the game" is only an idea. The order is our own judgement: how common it is, and how well it makes a decision.

| # | Problem | Guide says | In the game | Link |
|---|---|---|---|---|
| 1 | Bladder infection | Non-pregnant woman aged 18–65: symptoms are enough, usually no urine strip or culture; nitrofurantoin for 3 days. Pregnant, over 65 or a man: strip and culture | Not in the game at all. Same complaint, different answer: APPROVE the antibiotic, or a REFERRAL for the test | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/32/sagedasemate-hingamis-ja-kuseteede-infektsioonide-ambulatoorne-diagnostika-ja-ravi) |
| 2 | Low back pain | No warning signs: no X-ray or scan on the first visit; start with advice, then an anti-inflammatory if needed. Emergency: suddenly can't pass urine, loss of bowel control, numb groin, weakening legs | Patient demands an MRI → REFUSE. Another "just needs rest" → questions show the emergency → AMBULANCE | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid/197/alaseljavalu-diagnostika-ja-ravi-esmatasandil), [patient](https://ravijuhend.ee/patsiendivarav/juhendid/169/sinu-seljavalu-ajakohastatud) |
| 3 | High blood pressure, newly found | 140/90 or more: measure again on the same visit. Home readings morning and evening for 4–7 days, first day left out. From 180 or 110: start treatment without waiting for them | A single high reading, wants tablets today. Decision depends on the second reading | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid/280/taiskasvanute-korgvererohktove-kasitlus-esmatasandil-ajakohastatud) |
| 4 | Type 2 diabetes, newly found | Fasting glucose 7.0 or more, or HbA1c 6.5% or more, or symptoms with a random glucose of 11.1 or more | Results in the inbox: diabetes, prediabetes or normal. Follow-up for Andres (day 9) | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid/154/2-tuupi-diabeedi-diagnostika-ja-ravi) |
| 5 | Child's earache | Prefer watching to antibiotics at once. Consider antibiotics at once if the ear is discharging, or both ears are infected in a child under 2 | Parent demands antibiotics; the answer depends on discharge and age | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/32/sagedasemate-hingamis-ja-kuseteede-infektsioonide-ambulatoorne-diagnostika-ja-ravi) |
| 6 | Vomiting and diarrhoea | Mostly passes by itself; no probiotics. Emergency department if fluids won't stay down and there is hardly any urine, or strong stomach pain | Wants an antibiotic or loperamide → REFUSE; a dried-out patient → AMBULANCE | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/48/sagedasemate-naha-ja-pehmete-kudede-ning-seedetrakti-infektsioonide-ambulatoorne-diagnostika-ja-ravi), [patient](https://ravijuhend.ee/patsiendivarav/juhendid/288/juhised-oksendamise-javoi-kohulahtisusega-kulgeva-ageda-haigestumise-korral) |
| 7 | Blocked, runny nose for weeks | Runny nose for 10 days or more: steroid nose spray for up to 14 days | Wants an antibiotic "because it's been two weeks" | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/32/sagedasemate-hingamis-ja-kuseteede-infektsioonide-ambulatoorne-diagnostika-ja-ravi) |
| 8 | Red, hot, swollen leg (erysipelas) | Adult: cefadroxil for 5–7 days | Looks like a rash, is a bacterial infection → APPROVE the antibiotic | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/48/sagedasemate-naha-ja-pehmete-kudede-ning-seedetrakti-infektsioonide-ambulatoorne-diagnostika-ja-ravi) |
| 9 | Tick bite with a spreading red ring | Diagnose by looking; a blood test is not indicated. Doxycycline for 10 days or amoxicillin for 14 | Summer illness: fits as a photo in the inbox from a holiday. Contrast with Sulev (day 17), who has no ring | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/48/sagedasemate-naha-ja-pehmete-kudede-ning-seedetrakti-infektsioonide-ambulatoorne-diagnostika-ja-ravi) |
| 10 | Migraine or a dangerous headache | Typical migraine needs no brain scan. Warning signs: sudden worst headache of their life, new headache after 50, with fever or a neurological problem | Same opening line, questions tell them apart | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/22/migreeni-esmane-diagnostika-ja-farmakoteraapia-taiskasvanutel) |
| 11 | Swollen, painful joints | Five or more swollen joints: blood tests, then an e-consultation with a rheumatologist. Suspected septic arthritis: emergency department at once | A natural case for the E-CONSULT stamp | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid/180/poletikulise-liigeshaigusega-patsiendi-kasitlus-esmatasandil) |
| 12 | Health check at 40–65 | Work out the 10-year heart and vessel risk with SCORE2 | "I'm healthy, check everything" | [guide](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/25/40-65-aastase-taiskasvanu-tervise-jalgimise-ja-haiguste-ennetamise-juhend) |

Also possible, guides not read in detail: [COPD](https://ravijuhend.ee/tervishoiuvarav/juhendid/167/kroonilise-obstruktiivse-kopsuhaiguse-kasitlus), [atrial fibrillation](https://ravijuhend.ee/tervishoiuvarav/juhendid/263/kodade-virvendusarutmia-ravi-ja-kasitlusjuhend-ajakohastatud), [heart failure](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/18/kroonilise-sudamepuudulikkusega-taiskasvanud-patsiendi-kasitlus-esmatasandil), [kidney disease](https://ravijuhend.ee/tervishoiuvarav/juhendid/250/kroonilise-neeruhaiguse-ennetus-ja-kasitlus-ajakohastatud), [osteoporosis](https://ravijuhend.ee/tervishoiuvarav/juhendid-gp/36/osteoporoosi-kasitlus-esmatasandil), [alcohol](https://ravijuhend.ee/tervishoiuvarav/juhendid/149/alkoholitarvitamise-hairega-patsiendi-kasitlus), [quitting smoking](https://ravijuhend.ee/tervishoiuvarav/juhendid/178/tubaka-voi-nikotiinitoodetest-loobumise-noustamine), [child health checks](https://ravijuhend.ee/tervishoiuvarav/juhendid/191/lapse-tervise-jalgimise-juhend-ajakohastatud), [sepsis warning signs (patient)](https://ravijuhend.ee/patsiendivarav/juhendid/264/sepsise-veremurgistuse-ohumargid).

## How the game's rules compare

- **Strep throat matches.** The guide tests only when at least three of these are present: fever over 38, no cough, coated tonsils, tender neck glands. It gives antibiotics only if the test is positive. The game uses the first three.
- **Blood pressure crisis differs slightly.** The game says 180/110 with symptoms. The guide says 180 or 120, with organ damage. No change needed for play, but the wording will look different next to the link.
- **No approved guide** in the list for depression, contraception, allergies or thyroid problems. Contraception and thyroid link to other sources (see above); depression has a mental health card.
