"""
H5P Generator Configuration Model
Contains all task templates, feedback banks, base templates, and generation rules.
"""

SCHEMA_VERSION = "1.0"

# ── Default settings ──────────────────────────────────────────────────────────

DEFAULTS = {
    "language": "fi",
    "tone": "positive_pedagogy",
    "output_mode_priority": ["h5p_package", "content_json_bundle"],
    "copyright_policy": {
        "from_url": {
            "allow_verbatim_quotes_max_words": 50,
            "prefer_summarize_and_transform": True,
            "store_source_url_in_metadata": True,
        }
    },
    "guardrails": {
        "no_new_facts": True,
        "flag_uncertain_claims": True,
        "require_concrete_examples_when_possible": True,
        "avoid_trick_questions": True,
        "ensure_accessible_language": True,
    },
}

# ── Input source types ────────────────────────────────────────────────────────

INPUT_SOURCES = {
    "url": {
        "label_fi": "Verkkolinkki (URL)",
        "accepts": ["http", "https"],
        "description": "Hae sisältö verkkosivulta",
    },
    "text": {
        "label_fi": "Kopioi ja liitä teksti",
        "max_chars": 50000,
        "description": "Liitä teksti suoraan",
    },
    "topic": {
        "label_fi": "Aihe ilman tekstiä",
        "description": "Anna pelkkä aihe – sovellus generoi yleistason sisältöä",
    },
    "file": {
        "label_fi": "Tiedosto (PDF/Word/PowerPoint)",
        "accepts": [".pdf", ".docx", ".pptx"],
        "max_size_mb": 50,
        "description": "Lataa tiedosto tausta-aineistoksi",
    },
}

# ── Levels and styles ─────────────────────────────────────────────────────────

LEVELS = [
    {"id": "beginner", "label_fi": "Aloittelija"},
    {"id": "intermediate", "label_fi": "Perustaso"},
    {"id": "advanced", "label_fi": "Syventävä"},
]

STYLES = [
    {"id": "neutral", "label_fi": "Neutraali"},
    {"id": "encouraging", "label_fi": "Kannustava"},
]

SOURCE_USAGE_MODES = [
    {"id": "summarize", "label_fi": "Tiivistävä"},
    {"id": "questions_only", "label_fi": "Vain kysymysten teko"},
    {"id": "both", "label_fi": "Sekä tiivistelmä että kysymykset"},
]

# ── Base H5P templates ────────────────────────────────────────────────────────

BASE_TEMPLATES = {
    "text_tasks_v1": {
        "purpose": "text + tasks",
        "blanko_file": "interactive-book-4627-4627.h5p",
        "main_library": "H5P.InteractiveBook 1.11",
        "supports_score_bands": True,
    },
    "listening_v1": {
        "purpose": "audio + tasks",
        "blanko_file": "dictation-4622-4622.h5p",
        "main_library": "H5P.Dictation 1.3",
        "supports_score_bands": True,
    },
    "speaking_v1": {
        "purpose": "speaking practice",
        "blanko_file": "questionnaire-4621-4621.h5p",
        "main_library": "H5P.Questionnaire 1.3",
        "supports_score_bands": False,
    },
    "writing_v1": {
        "purpose": "writing practice",
        "blanko_file": "essay-4625-4625.h5p",
        "main_library": "H5P.Essay 1.5",
        "supports_score_bands": True,
    },
}

# ── Feedback banks ────────────────────────────────────────────────────────────

FEEDBACK_BANKS = {
    "score_bands_4_fi_v1": {
        "bands": [
            {
                "min_percent": 0,
                "max_percent": 24,
                "label": "0–24 %",
                "phrases": [
                    "Aloitit tärkeimmän osuuden eli kokeilit ja se on jo askel eteenpäin. Käy rauhassa läpi ydinkohdat ja tee tehtävä uudelleen.",
                    "Nyt tarvitaan vielä peruspalikoita, mutta suunta on hyvä. Valitse 2–3 asiaa ja opettele ne ensin kunnolla.",
                    "Tämä on hyvä lähtötaso: tiedät jo, mistä aiheessa on kyse. Seuraavaksi keskity keskeisiin käsitteisiin.",
                    "Ei hätää, tämä tehtävä näyttää sinulle, mihin kannattaa panostaa. Ota yksi osio kerrallaan.",
                    "Hyvä että teit tehtävän loppuun. Tee seuraavaksi lyhyt kertaus ja yritä uudestaan heti perään.",
                    "Tässä kohtaa harjoittelu auttaa eniten. Keskity erityisesti kysymyksiin, joissa epäröit.",
                    "Sinulla on vielä matkaa tavoitteeseen, mutta nyt tiedät mitä harjoitella. Se on arvokasta.",
                    "Olet hyvällä alulla. Kun opit muutaman avainasian, tuloksesi nousee nopeasti.",
                    "Nyt kannattaa lukea ohjeet ja esimerkit vielä kerran. Sen jälkeen tämä alkaa aueta.",
                    "Tehtävä toimi harjoituksena ja se on sen tarkoituskin. Uusi kierros tekee jo ison eron.",
                ],
            },
            {
                "min_percent": 25,
                "max_percent": 49,
                "label": "25–49 %",
                "phrases": [
                    "Hyvä, sinulla on jo osa perusteista hallussa. Seuraavaksi vahvista epävarmat kohdat.",
                    "Olet oikeilla jäljillä. Kun kerrataan ydinkäsitteet, saat helposti lisää pisteitä.",
                    "Tämä on lupaava tulos harjoitteluvaiheessa. Keskity kahteen vaikeimpaan teemaan.",
                    "Sinulla näkyy jo ymmärrystä. Harjoittele vielä esimerkkien kautta, niin varmuus kasvaa.",
                    "Hienoa, että sait jo useita kohtia oikein. Tee nyt uusi yritys ja katso, mihin kompastuit.",
                    "Olet rakentamassa osaamista hyvin. Pieni kertaus ja seuraava kierros vie pitkälle.",
                    "Tässä näkyy jo pohja. Nyt tarvitaan vielä lisää toistoa ja tarkkuutta.",
                    "Hyvä yritys. Valitse yksi osa-alue, opettele se ja testaa heti uudelleen.",
                    "Olet lähellä keskitasoa. Seuraavaksi keskity siihen, miksi oikea vastaus on oikea.",
                    "Tämä kertoo, että opit jo. Nyt hiotaan ja nostetaan tasoa seuraavalla yrityksellä.",
                ],
            },
            {
                "min_percent": 50,
                "max_percent": 74,
                "label": "50–74 %",
                "phrases": [
                    "Hienoa, sinulla on hyvä osaaminen. Viimeiset epävarmat kohdat vielä kuntoon, niin olet maalissa.",
                    "Olet selvästi sisäistänyt kokonaisuuden. Tarkista vielä muutama yksityiskohta ja kokeile uudestaan.",
                    "Tämä on jo vahva tulos. Seuraavaksi keskity vaikeimpiin kysymyksiin ja perusteluihin.",
                    "Hyvä työ. Sinulla on paljon oikein, ja pienellä viilauksella pääset huipputulokseen.",
                    "Olet hyvällä tasolla. Kertaa erityisesti ne kohdat, joissa vaihtoehdot sekoittuivat.",
                    "Tämä näyttää varmaa osaamista. Seuraava kierros voi olla jo läpäisevä.",
                    "Olet lähellä tavoitetta. Tee vielä yksi tarkentava harjoitus ja huomaat eron.",
                    "Hyvin tehty. Pidä tämä rytmi ja tee nopeasti uusinta, niin muisti vahvistuu.",
                    "Sinulla on hyvä ymmärrys. Nyt haetaan vielä varmuutta soveltaviin kohtiin.",
                    "Tämä on erinomainen harjoitustulos. Seuraavaksi tähtää siihen, että osaat myös perustella valintasi.",
                ],
            },
            {
                "min_percent": 75,
                "max_percent": 100,
                "label": "75–100 %",
                "phrases": [
                    "Mahtavaa, hallitset kokonaisuuden erinomaisesti. Voit luottaa osaamiseesi.",
                    "Huipputulos. Sinulla on selkeä ymmärrys ja hyvä varmuus vastauksissa.",
                    "Erinomaista työskentelyä. Tästä näkyy, että olet opiskellut fiksusti.",
                    "Loistavaa, osaat sekä ydinkohdat että yksityiskohdat. Jatka samaan malliin.",
                    "Tosi hieno suoritus. Seuraavaksi voit kokeilla soveltavia esimerkkejä ja syventää osaamista.",
                    "Olet selvästi valmis etenemään seuraavaan tasoon. Hyvä!",
                    "Erinomainen tulos ja tasainen varmuus. Tämä on vahvaa osaamista.",
                    "Upea suoritus. Jos haluat, voit haastaa itseäsi vaikeammilla tehtävillä.",
                    "Olet todella hyvin kartalla. Tämä on juuri sitä osaamista, mitä tavoitteissa haetaan.",
                    "Hienosti tehty. Tästä on hyvä jatkaa, koska perusta on kunnossa.",
                ],
            },
        ],
    },
}

# ── Task templates (9 models) ─────────────────────────────────────────────────

TASK_TEMPLATES = {
    "basics_understanding": {
        "label_fi": "Perusteiden ymmärtämistä mittaava tehtävä",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.25, "understand": 0.60, "apply": 0.15},
            "item_count": {"default": 10, "min": 8, "max": 12},
            "activity_mix": [
                {"type": "multiple_choice", "share": 0.60},
                {"type": "true_false", "share": 0.40},
            ],
            "difficulty_mix": {"easy": 0.30, "medium": 0.50, "hard": 0.20},
            "required_patterns": [
                "at_least_3_best_explanation_or_best_example_questions"
            ],
        },
    },
    "review_practice": {
        "label_fi": "Kertaustehtävä",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 50,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.55, "understand": 0.35, "apply": 0.10},
            "item_count": {"default": 15, "min": 10, "max": 20},
            "activity_mix": [
                {"type": "multiple_choice", "share": 0.50},
                {"type": "true_false", "share": 0.20},
                {"type": "gap_fill", "share": 0.30},
            ],
            "difficulty_mix": {"easy": 0.45, "medium": 0.45, "hard": 0.10},
            "required_patterns": ["at_least_3_core_idea_questions"],
        },
    },
    "exam_training": {
        "label_fi": "Kokeeseen harjoittelu",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.35, "understand": 0.45, "apply": 0.20},
            "item_count": {"default": 20, "min": 15, "max": 30},
            "activity_mix": [
                {"type": "multiple_choice", "share": 0.70},
                {"type": "true_false", "share": 0.20},
                {"type": "scenario_multiple_choice", "share": 0.10},
            ],
            "difficulty_mix": {"easy": 0.30, "medium": 0.50, "hard": 0.20},
            "required_patterns": ["ensure_coverage_across_all_major_topics"],
        },
    },
    "applied_skill": {
        "label_fi": "Soveltavaa osaamista mittaava tehtävä",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.10, "understand": 0.35, "apply": 0.55},
            "item_count": {"default": 8, "min": 6, "max": 12},
            "activity_mix": [
                {"type": "scenario_multiple_choice", "share": 0.70},
                {"type": "multiple_choice", "share": 0.30},
            ],
            "difficulty_mix": {"easy": 0.20, "medium": 0.50, "hard": 0.30},
            "required_patterns": [
                "every_scenario_has_reasoned_feedback_for_each_option"
            ],
        },
    },
    "vocabulary": {
        "label_fi": "Sanastotehtävä",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.60, "understand": 0.30, "apply": 0.10},
            "item_count": {"default": 18, "min": 10, "max": 25},
            "activity_mix": [
                {"type": "gap_fill", "share": 0.60},
                {"type": "multiple_choice", "share": 0.25},
                {"type": "true_false", "share": 0.15},
            ],
            "difficulty_mix": {"easy": 0.35, "medium": 0.50, "hard": 0.15},
            "required_patterns": ["each_term_has_context_sentence"],
        },
    },
    "speaking": {
        "label_fi": "Puhumista harjoittava tehtävä",
        "packaging": {
            "base_template_id": "speaking_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": False,
        },
        "assessment": {
            "mode": "rubric_recommended",
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
            "note_to_teacher": "Suositus: rubric-arviointi. Prosenttipisteet vain, jos käytössä on luotettava pisteytyskomponentti.",
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.10, "understand": 0.30, "apply": 0.60},
            "item_count": {"default": 5, "min": 3, "max": 8},
            "activity_mix": [
                {"type": "speaking_prompt", "share": 1.0},
            ],
            "difficulty_mix": {"easy": 0.30, "medium": 0.50, "hard": 0.20},
            "required_patterns": [
                "include_model_phrases_optional",
                "include_self_reflection_questions",
            ],
        },
    },
    "writing": {
        "label_fi": "Kirjoittamista harjoittava tehtävä",
        "packaging": {
            "base_template_id": "writing_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": False,
        },
        "assessment": {
            "mode": "rubric_required",
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
            "rubric_dimensions": [
                "selkeys",
                "rakenne",
                "asiasisältö",
                "sanasto",
                "kielioppi_tai_terminologia",
            ],
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.10, "understand": 0.35, "apply": 0.55},
            "item_count": {"default": 2, "min": 1, "max": 4},
            "activity_mix": [
                {"type": "writing_prompt", "share": 1.0},
            ],
            "difficulty_mix": {"easy": 0.25, "medium": 0.50, "hard": 0.25},
            "required_patterns": [
                "include_outline_scaffold",
                "include_self_checklist",
            ],
        },
    },
    "reading_comprehension": {
        "label_fi": "Luetunymmärtämistehtävä",
        "packaging": {
            "base_template_id": "text_tasks_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.25, "understand": 0.50, "apply": 0.25},
            "item_count": {"default": 12, "min": 8, "max": 15},
            "activity_mix": [
                {"type": "multiple_choice", "share": 0.60},
                {"type": "true_false", "share": 0.20},
                {"type": "multiple_choice", "share": 0.20},
            ],
            "difficulty_mix": {"easy": 0.30, "medium": 0.50, "hard": 0.20},
            "required_patterns": ["at_least_2_inference_questions"],
        },
    },
    "listening_comprehension": {
        "label_fi": "Kuullunymmärtämistehtävä",
        "packaging": {
            "base_template_id": "listening_v1",
            "score_band_feedback_bank_id": "score_bands_4_fi_v1",
            "inject_score_bands_if_supported": True,
        },
        "assessment": {
            "pass_mark_percent": 75,
            "show_recommended_score_bands": True,
        },
        "generation_rules": {
            "taxonomy_weights": {"remember": 0.25, "understand": 0.55, "apply": 0.20},
            "item_count": {"default": 10, "min": 6, "max": 12},
            "activity_mix": [
                {"type": "multiple_choice", "share": 0.70},
                {"type": "true_false", "share": 0.30},
            ],
            "difficulty_mix": {"easy": 0.30, "medium": 0.50, "hard": 0.20},
            "required_patterns": [
                "if_no_audio_provided_create_script_placeholder_and_teacher_task"
            ],
        },
    },
}
