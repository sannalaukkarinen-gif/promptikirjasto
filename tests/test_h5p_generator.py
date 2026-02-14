"""
H5P Generator Test Suite
10 test cases covering all major components.

Run: python -m pytest tests/test_h5p_generator.py -v
"""

import json
import zipfile
import io
import pytest

from h5p_generator.config import TASK_TEMPLATES, FEEDBACK_BANKS, BASE_TEMPLATES
from h5p_generator.modules.input_handler import (
    process_raw_text,
    process_topic_only,
    split_into_sections,
    _clean_text,
)
from h5p_generator.modules.content_generator import generate_content
from h5p_generator.modules.h5p_packager import (
    build_content_json,
    build_h5p_json,
    package_h5p,
    export_content_json_bundle,
)


# ── Example data ──────────────────────────────────────────────────────────────

EXAMPLE_TEXT_FI = """
Työturvallisuuden perusteet autokorjaamossa

Autokorjaamossa työskentely edellyttää turvallisten työtapojen hallintaa. Jokaisella
työntekijällä on vastuu omasta ja työtovereiden turvallisuudesta.

Henkilösuojaimet

Suojalasit ovat pakolliset kaikissa hitsaus- ja hionta­töissä. Kuulosuojaimet
on käytettävä, kun melutaso ylittää 85 desibeliä. Turvakengät suojaavat jalkoja
putoavilta esineiltä ja liukkaudelta.

Kemikaalien käsittely

Öljyt, liuottimet ja jäähdytysnesteet on säilytettävä niille tarkoitetuissa
astioissa. Käyttöturvallisuustiedotteet (KTT) on pidettävä kaikkien saatavilla.
Ensiapuvälineet tulee olla lähellä kemikaalien käsittelypaikkaa.

Nostot ja ergonomia

Raskaita osia nostettaessa käytetään aina nostinta tai tunkki­a. Selkä pidetään
suorana ja nostetaan jaloilla. Toistuvissa töissä pidetään taukoja.
"""

EXAMPLE_TOPIC = "Työturvallisuuden perusteet autokorjaamossa"


# ── Test 1: Text input processing ─────────────────────────────────────────────

def test_1_raw_text_processing():
    """Test that raw text is processed correctly: cleaned, title extracted."""
    result = process_raw_text(EXAMPLE_TEXT_FI)
    assert result["success"] is True
    assert len(result["text"]) > 100
    assert result["title"]  # Title should be extracted
    assert result["error"] is None


# ── Test 2: Topic-only input ──────────────────────────────────────────────────

def test_2_topic_only_input():
    """Test topic-only input (no source material)."""
    result = process_topic_only(EXAMPLE_TOPIC)
    assert result["success"] is True
    assert result["is_topic_only"] is True
    assert result["topic"] == EXAMPLE_TOPIC
    assert result["title"] == EXAMPLE_TOPIC


# ── Test 3: Section splitting ─────────────────────────────────────────────────

def test_3_section_splitting():
    """Test that text is split into logical sections."""
    sections = split_into_sections(EXAMPLE_TEXT_FI)
    assert len(sections) >= 2  # Should find at least 2 sections
    for section in sections:
        assert "heading" in section
        assert "content" in section


# ── Test 4: Content generation with all 9 templates ──────────────────────────

@pytest.mark.parametrize("template_id", list(TASK_TEMPLATES.keys()))
def test_4_generate_content_all_templates(template_id):
    """Test content generation works for all 9 task templates."""
    generated = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id=template_id,
        title="Testi",
    )
    assert generated["template_id"] == template_id
    assert generated["template_label"] == TASK_TEMPLATES[template_id]["label_fi"]
    assert len(generated["questions"]) > 0
    assert len(generated["feedback_bands"]) == 4  # 4 score bands
    assert generated["assessment"]["pass_mark_percent"] > 0


# ── Test 5: Question structure validation ─────────────────────────────────────

def test_5_question_structure():
    """Test that generated questions have correct structure per type."""
    generated = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="basics_understanding",
        title="Testi",
    )
    for q in generated["questions"]:
        assert "type" in q
        assert "index" in q
        assert "difficulty" in q
        assert q["difficulty"] in ("easy", "medium", "hard")

        if q["type"] == "multiple_choice":
            assert "question" in q
            assert "answers" in q
            assert len(q["answers"]) >= 3
            assert any(a["correct"] for a in q["answers"])
            for a in q["answers"]:
                assert "text" in a
                assert "correct" in a

        elif q["type"] == "true_false":
            assert "question" in q
            assert "correct" in q
            assert isinstance(q["correct"], bool)


# ── Test 6: Feedback bands completeness ───────────────────────────────────────

def test_6_feedback_bands():
    """Test that feedback bands cover 0-100% and have Finnish phrases."""
    bank = FEEDBACK_BANKS["score_bands_4_fi_v1"]
    bands = bank["bands"]
    assert len(bands) == 4

    expected_ranges = [(0, 24), (25, 49), (50, 74), (75, 100)]
    for band, (expected_min, expected_max) in zip(bands, expected_ranges):
        assert band["min_percent"] == expected_min
        assert band["max_percent"] == expected_max
        assert len(band["phrases"]) == 10  # 10 phrases per band
        for phrase in band["phrases"]:
            assert len(phrase) > 20  # Meaningful feedback


# ── Test 7: H5P content.json for Interactive Book ─────────────────────────────

def test_7_interactive_book_content_json():
    """Test that Interactive Book content.json has correct H5P structure."""
    generated = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="basics_understanding",
        title="Testi",
    )
    content = build_content_json(generated)

    assert "chapters" in content
    assert len(content["chapters"]) >= 2  # At least 1 content + 1 assessment chapter
    assert content.get("showCoverPage") is True

    for chapter in content["chapters"]:
        assert chapter["library"] == "H5P.Column 1.18"
        assert "subContentId" in chapter
        assert "params" in chapter
        assert "content" in chapter["params"]

        for block in chapter["params"]["content"]:
            assert "content" in block
            lib = block["content"]["library"]
            assert lib.startswith("H5P.")


# ── Test 8: H5P packaging (ZIP structure) ─────────────────────────────────────

def test_8_h5p_package_structure():
    """Test that .h5p output is a valid ZIP with correct files."""
    generated = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="review_practice",
        title="Kertaus",
    )
    h5p_bytes = package_h5p(generated)

    assert len(h5p_bytes) > 100

    zf = zipfile.ZipFile(io.BytesIO(h5p_bytes))
    names = zf.namelist()
    assert "h5p.json" in names
    assert "content/content.json" in names

    # Validate h5p.json
    h5p_meta = json.loads(zf.read("h5p.json"))
    assert h5p_meta["mainLibrary"] == "H5P.InteractiveBook"
    assert h5p_meta["title"] == "Kertaus"

    # Validate content.json is valid JSON
    content = json.loads(zf.read("content/content.json"))
    assert "chapters" in content

    zf.close()


# ── Test 9: Writing & speaking templates use correct H5P types ────────────────

def test_9_special_templates():
    """Test that writing uses Essay and speaking uses Questionnaire."""
    # Writing → Essay
    gen_writing = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="writing",
        title="Kirjoitus",
    )
    h5p_json_w = build_h5p_json(gen_writing)
    assert h5p_json_w["mainLibrary"] == "H5P.Essay"

    content_w = build_content_json(gen_writing)
    assert "taskDescription" in content_w
    assert "behaviour" in content_w

    # Speaking → Questionnaire
    gen_speaking = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="speaking",
        title="Puhuminen",
    )
    h5p_json_s = build_h5p_json(gen_speaking)
    assert h5p_json_s["mainLibrary"] == "H5P.Questionnaire"

    content_s = build_content_json(gen_speaking)
    assert "questionnaireElements" in content_s

    # Listening → Dictation
    gen_listen = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="listening_comprehension",
        title="Kuuntelu",
    )
    h5p_json_l = build_h5p_json(gen_listen)
    assert h5p_json_l["mainLibrary"] == "H5P.Dictation"


# ── Test 10: JSON export bundle ───────────────────────────────────────────────

def test_10_json_bundle_export():
    """Test the content.json + h5p.json bundle export."""
    generated = generate_content(
        text=EXAMPLE_TEXT_FI,
        template_id="exam_training",
        title="Tentti",
    )
    bundle = export_content_json_bundle(generated)

    assert "content.json" in bundle
    assert "h5p.json" in bundle

    # Verify JSON serializable
    json_str = json.dumps(bundle, ensure_ascii=False)
    assert len(json_str) > 100

    # Verify content structure
    assert bundle["h5p.json"]["title"] == "Tentti"
    assert "chapters" in bundle["content.json"]


# ── Run directly ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
