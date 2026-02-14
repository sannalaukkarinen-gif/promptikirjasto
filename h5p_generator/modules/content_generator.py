"""
Content Generator Module
Generates pedagogical content (questions, sections, tasks) based on input text and selected template.
Uses rule-based generation with the configuration model.
"""

import random
import re
import hashlib
from typing import Optional
from h5p_generator.config import TASK_TEMPLATES, FEEDBACK_BANKS, DEFAULTS


def generate_content(
    text: str,
    template_id: str,
    item_count: Optional[int] = None,
    level: str = "intermediate",
    style: str = "encouraging",
    language: str = "fi",
    source_usage: str = "both",
    title: str = "",
    is_topic_only: bool = False,
) -> dict:
    """
    Generate pedagogical content based on input text and template configuration.

    Returns:
        dict with keys:
            - title: str
            - template_id: str
            - sections: list of section dicts
            - questions: list of question dicts
            - assessment: assessment config
            - feedback_bands: list of feedback band dicts
            - metadata: dict
    """
    template = TASK_TEMPLATES.get(template_id)
    if not template:
        raise ValueError(f"Tuntematon malli: {template_id}")

    rules = template["generation_rules"]
    assessment = template["assessment"]
    packaging = template["packaging"]

    # Determine item count
    count_config = rules["item_count"]
    if item_count is None:
        item_count = count_config["default"]
    item_count = max(count_config["min"], min(count_config["max"], item_count))

    # Extract key points from text
    if is_topic_only:
        key_points = _generate_topic_based_points(text or title, item_count)
        sections = [{"heading": title or text, "content": "", "key_points": key_points}]
    else:
        sections = _extract_sections_with_points(text)
        key_points = []
        for section in sections:
            key_points.extend(section.get("key_points", []))

    # Generate questions based on activity mix
    questions = _generate_questions(
        key_points=key_points,
        sections=sections,
        activity_mix=rules["activity_mix"],
        difficulty_mix=rules["difficulty_mix"],
        taxonomy_weights=rules["taxonomy_weights"],
        item_count=item_count,
        template_id=template_id,
        level=level,
        style=style,
    )

    # Get feedback bands
    feedback_bank_id = packaging.get("score_band_feedback_bank_id", "score_bands_4_fi_v1")
    feedback_bank = FEEDBACK_BANKS.get(feedback_bank_id, FEEDBACK_BANKS["score_bands_4_fi_v1"])
    feedback_bands = _select_feedback_phrases(feedback_bank)

    return {
        "title": title or "H5P-tehtävä",
        "template_id": template_id,
        "template_label": template["label_fi"],
        "sections": sections,
        "questions": questions,
        "assessment": {
            "pass_mark_percent": assessment.get("pass_mark_percent", 75),
            "mode": assessment.get("mode", "automatic"),
            "rubric_dimensions": assessment.get("rubric_dimensions", []),
            "note_to_teacher": assessment.get("note_to_teacher", ""),
        },
        "feedback_bands": feedback_bands,
        "metadata": {
            "language": language,
            "level": level,
            "style": style,
            "source_usage": source_usage,
            "item_count": len(questions),
            "is_topic_only": is_topic_only,
            "guardrails_applied": DEFAULTS["guardrails"],
        },
    }


def _extract_sections_with_points(text: str) -> list:
    """Extract sections and key points from text."""
    from h5p_generator.modules.input_handler import split_into_sections

    raw_sections = split_into_sections(text)
    sections = []

    for section in raw_sections:
        content = section["content"]
        sentences = _split_sentences(content)
        # Select key sentences (simple heuristic: longer, informative sentences)
        key_points = _extract_key_points(sentences)
        sections.append({
            "heading": section["heading"],
            "content": content,
            "key_points": key_points,
        })

    return sections


def _split_sentences(text: str) -> list:
    """Split text into sentences."""
    # Simple sentence splitter for Finnish/general text
    sentences = re.split(r"(?<=[.!?])\s+", text)
    return [s.strip() for s in sentences if len(s.strip()) > 10]


def _extract_key_points(sentences: list) -> list:
    """Extract key points from sentences using heuristics."""
    if not sentences:
        return []

    scored = []
    for sent in sentences:
        score = 0
        # Prefer longer sentences (more information)
        if len(sent) > 40:
            score += 1
        if len(sent) > 80:
            score += 1
        # Prefer sentences with key phrases
        if any(kw in sent.lower() for kw in [
            "tärkeä", "oleellinen", "keskeinen", "perus", "tarkoittaa",
            "määritelmä", "esimerkiksi", "huomaa", "muista", "on",
            "tarkoittaa", "sisältää", "koostuu", "vaikuttaa"
        ]):
            score += 2
        # Avoid very long sentences
        if len(sent) > 200:
            score -= 1
        scored.append((score, sent))

    scored.sort(key=lambda x: x[0], reverse=True)
    # Take top points, max 10
    return [s[1] for s in scored[:10]]


def _generate_topic_based_points(topic: str, count: int) -> list:
    """Generate placeholder key points for topic-only input."""
    base_points = [
        f"{topic}: peruskäsitteet ja määritelmät",
        f"{topic}: keskeiset periaatteet",
        f"{topic}: käytännön sovellukset",
        f"{topic}: turvallisuusnäkökohdat",
        f"{topic}: lainsäädäntö ja ohjeistukset",
        f"{topic}: yleisimmät virheet ja väärinkäsitykset",
        f"{topic}: parhaat käytännöt",
        f"{topic}: arviointi ja laadunvarmistus",
    ]
    return base_points[:min(count, len(base_points))]


def _generate_questions(
    key_points: list,
    sections: list,
    activity_mix: list,
    difficulty_mix: dict,
    taxonomy_weights: dict,
    item_count: int,
    template_id: str,
    level: str,
    style: str,
) -> list:
    """Generate questions based on configuration rules."""
    questions = []

    # Calculate how many of each type
    type_counts = {}
    remaining = item_count
    for i, activity in enumerate(activity_mix):
        if i == len(activity_mix) - 1:
            type_counts[activity["type"]] = remaining
        else:
            count = max(1, round(item_count * activity["share"]))
            type_counts[activity["type"]] = count
            remaining -= count

    # Calculate difficulty distribution
    difficulties = []
    for _ in range(item_count):
        r = random.random()
        if r < difficulty_mix.get("easy", 0.3):
            difficulties.append("easy")
        elif r < difficulty_mix.get("easy", 0.3) + difficulty_mix.get("medium", 0.5):
            difficulties.append("medium")
        else:
            difficulties.append("hard")

    random.shuffle(difficulties)

    # Calculate taxonomy distribution
    taxonomies = []
    for _ in range(item_count):
        r = random.random()
        if r < taxonomy_weights.get("remember", 0.3):
            taxonomies.append("remember")
        elif r < taxonomy_weights.get("remember", 0.3) + taxonomy_weights.get("understand", 0.4):
            taxonomies.append("understand")
        else:
            taxonomies.append("apply")

    random.shuffle(taxonomies)

    q_index = 0
    for q_type, count in type_counts.items():
        for i in range(count):
            if q_index >= item_count:
                break
            point_index = q_index % max(len(key_points), 1)
            point = key_points[point_index] if key_points else f"Aihe #{q_index + 1}"
            difficulty = difficulties[q_index] if q_index < len(difficulties) else "medium"
            taxonomy = taxonomies[q_index] if q_index < len(taxonomies) else "understand"

            question = _create_question(
                q_type=q_type,
                key_point=point,
                index=q_index,
                difficulty=difficulty,
                taxonomy=taxonomy,
                level=level,
                style=style,
                template_id=template_id,
            )
            questions.append(question)
            q_index += 1

    return questions


def _create_question(
    q_type: str,
    key_point: str,
    index: int,
    difficulty: str,
    taxonomy: str,
    level: str,
    style: str,
    template_id: str,
) -> dict:
    """Create a single question based on type and parameters."""

    # Truncate key point for question text
    point_short = key_point[:200] if len(key_point) > 200 else key_point

    if q_type in ("multiple_choice", "scenario_multiple_choice"):
        return _create_multiple_choice(point_short, index, difficulty, taxonomy, q_type == "scenario_multiple_choice")
    elif q_type == "true_false":
        return _create_true_false(point_short, index, difficulty, taxonomy)
    elif q_type in ("gap_fill", "gap_fill_or_drag_words"):
        return _create_gap_fill(point_short, index, difficulty)
    elif q_type == "speaking_prompt":
        return _create_speaking_prompt(point_short, index, difficulty)
    elif q_type == "writing_prompt":
        return _create_writing_prompt(point_short, index, difficulty)
    else:
        return _create_multiple_choice(point_short, index, difficulty, taxonomy, False)


def _create_multiple_choice(point: str, index: int, difficulty: str, taxonomy: str, is_scenario: bool) -> dict:
    """Create a multiple choice question."""
    prefix = f"Skenaario: Kuvittele tilanne, jossa sovelletaan seuraavaa: " if is_scenario else ""

    q = {
        "type": "multiple_choice",
        "index": index,
        "difficulty": difficulty,
        "taxonomy": taxonomy,
        "question": f"{prefix}Mikä seuraavista väittämistä pitää paikkansa? (Aihe: {point})",
        "answers": [
            {
                "text": f"Oikea vastaus liittyen: {point}",
                "correct": True,
                "feedback_chosen": "Oikein! Tämä on keskeinen asia.",
                "feedback_not_chosen": "",
            },
            {
                "text": f"Väärä vaihtoehto A (eri näkökulma aiheeseen: {point[:50]})",
                "correct": False,
                "feedback_chosen": "Tämä ei ole oikein. Tarkista ydinkohdat uudelleen.",
                "feedback_not_chosen": "",
            },
            {
                "text": f"Väärä vaihtoehto B (harhaanjohtava muotoilu aiheesta: {point[:50]})",
                "correct": False,
                "feedback_chosen": "Ei aivan. Palaa materiaaliin ja lue kohta uudelleen.",
                "feedback_not_chosen": "",
            },
        ],
        "is_scenario": is_scenario,
        "editable": True,
        "_teacher_note": "Muokkaa kysymys ja vastausvaihtoehdot oppimateriaalin perusteella.",
    }

    # Add 4th option for harder questions
    if difficulty in ("medium", "hard"):
        q["answers"].append({
            "text": f"Väärä vaihtoehto C (lähellä oikeaa, mutta epätarkka: {point[:40]})",
            "correct": False,
            "feedback_chosen": "Lähellä, mutta ei aivan oikein. Tarkenna ymmärrystäsi.",
            "feedback_not_chosen": "",
        })

    return q


def _create_true_false(point: str, index: int, difficulty: str, taxonomy: str) -> dict:
    """Create a true/false question."""
    is_true = random.choice([True, False])
    return {
        "type": "true_false",
        "index": index,
        "difficulty": difficulty,
        "taxonomy": taxonomy,
        "question": f"Väittämä: {point}",
        "correct": is_true,
        "feedback_correct": "Oikein! Hyvä, muistit tämän.",
        "feedback_incorrect": "Tarkista tämä kohta materiaalista.",
        "editable": True,
        "_teacher_note": "Tarkista väittämän oikeellisuus ja muokkaa tarvittaessa.",
    }


def _create_gap_fill(point: str, index: int, difficulty: str) -> dict:
    """Create a gap fill / fill-in-the-blanks question."""
    words = point.split()
    # Pick a word to blank out (prefer longer, meaningful words)
    candidates = [w for w in words if len(w) > 4 and w.isalpha()]
    blank_word = candidates[0] if candidates else (words[0] if words else "sana")

    sentence_with_gap = point.replace(blank_word, f"*{blank_word}*", 1)

    return {
        "type": "gap_fill",
        "index": index,
        "difficulty": difficulty,
        "taxonomy": "remember",
        "sentence": sentence_with_gap,
        "blank_word": blank_word,
        "context": point,
        "editable": True,
        "_teacher_note": "Tähdillä merkitty sana on aukko. Muokkaa lausetta tarvittaessa.",
    }


def _create_speaking_prompt(point: str, index: int, difficulty: str) -> dict:
    """Create a speaking practice prompt."""
    prompts_by_difficulty = {
        "easy": f"Selitä omin sanoin, mitä tarkoittaa: {point}",
        "medium": f"Kerro 1–2 minuutin puheenvuoro aiheesta: {point}. Käytä esimerkkejä.",
        "hard": f"Pidä lyhyt esitys aiheesta: {point}. Perustele näkemyksesi ja anna konkreettisia esimerkkejä.",
    }
    return {
        "type": "speaking_prompt",
        "index": index,
        "difficulty": difficulty,
        "taxonomy": "apply",
        "prompt": prompts_by_difficulty.get(difficulty, prompts_by_difficulty["medium"]),
        "model_phrases": [
            f"Esimerkkilause aiheesta: {point[:60]}",
        ],
        "self_reflection": [
            "Puhuitko selkeästi ja johdonmukaisesti?",
            "Käytitkö aiheeseen liittyvää sanastoa?",
            "Antoitko esimerkkejä?",
        ],
        "editable": True,
        "_teacher_note": "Muokkaa puhepromptia ja lisää esimerkkifraaseja.",
    }


def _create_writing_prompt(point: str, index: int, difficulty: str) -> dict:
    """Create a writing practice prompt."""
    return {
        "type": "writing_prompt",
        "index": index,
        "difficulty": difficulty,
        "taxonomy": "apply",
        "prompt": f"Kirjoita lyhyt teksti (150–300 sanaa) aiheesta: {point}",
        "outline_scaffold": [
            "1. Johdanto: esittele aihe lyhyesti",
            "2. Pääkohdat: käsittele 2–3 keskeistä asiaa",
            "3. Esimerkit: anna konkreettisia esimerkkejä",
            "4. Yhteenveto: tiivistä tärkeimmät opit",
        ],
        "self_checklist": [
            "Onko tekstissä selkeä rakenne (alku, keskikohta, loppu)?",
            "Käytätkö alan keskeistä sanastoa?",
            "Ovatko lauseesi ymmärrettäviä?",
            "Tukevatko esimerkit väitteitäsi?",
        ],
        "rubric_dimensions": [
            {"name": "Selkeys", "max_points": 5},
            {"name": "Rakenne", "max_points": 5},
            {"name": "Asiasisältö", "max_points": 5},
            {"name": "Sanasto", "max_points": 5},
            {"name": "Kielioppi", "max_points": 5},
        ],
        "editable": True,
        "_teacher_note": "Muokkaa kirjoituspromptia ja arviointikriteerejä.",
    }


def _select_feedback_phrases(feedback_bank: dict) -> list:
    """Select one feedback phrase per band from the bank."""
    bands = []
    for band in feedback_bank.get("bands", []):
        phrases = band.get("phrases", [])
        selected = random.choice(phrases) if phrases else ""
        bands.append({
            "min_percent": band["min_percent"],
            "max_percent": band["max_percent"],
            "label": band["label"],
            "feedback": selected,
            "all_phrases": phrases,
        })
    return bands


def regenerate_question(question: dict, key_point: str = "") -> dict:
    """Regenerate a single question (for "regenerate this item" feature)."""
    point = key_point or question.get("question", "Aihe")
    q_type = question.get("type", "multiple_choice")
    difficulty = question.get("difficulty", "medium")
    taxonomy = question.get("taxonomy", "understand")
    index = question.get("index", 0)

    return _create_question(
        q_type=q_type,
        key_point=point,
        index=index,
        difficulty=difficulty,
        taxonomy=taxonomy,
        level="intermediate",
        style="encouraging",
        template_id="",
    )
