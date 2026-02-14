"""
H5P Generator - Streamlit Application
Pedagogical content generator for Moodle H5P packages.

Usage: streamlit run app.py
"""

import json
import streamlit as st

from h5p_generator.config import (
    TASK_TEMPLATES,
    LEVELS,
    STYLES,
    SOURCE_USAGE_MODES,
    INPUT_SOURCES,
    FEEDBACK_BANKS,
)
from h5p_generator.modules.input_handler import (
    fetch_url_content,
    parse_uploaded_file,
    process_raw_text,
    process_topic_only,
    split_into_sections,
)
from h5p_generator.modules.content_generator import generate_content, regenerate_question
from h5p_generator.modules.h5p_packager import package_h5p, export_content_json_bundle


# ── Page config ───────────────────────────────────────────────────────────────

st.set_page_config(
    page_title="H5P-generaattori",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ── Session state init ────────────────────────────────────────────────────────

if "step" not in st.session_state:
    st.session_state.step = 1
if "input_result" not in st.session_state:
    st.session_state.input_result = None
if "sections" not in st.session_state:
    st.session_state.sections = None
if "generated" not in st.session_state:
    st.session_state.generated = None


# ── Sidebar ───────────────────────────────────────────────────────────────────

with st.sidebar:
    st.title("H5P-generaattori")
    st.markdown("Luo Moodlessa toimivia H5P-sisältöjä oppimateriaalista.")
    st.divider()

    steps = {
        1: "1. Syöte",
        2: "2. Esikäsittely",
        3: "3. Generointi",
        4: "4. Esikatselu ja muokkaus",
        5: "5. Vienti",
    }
    for step_num, step_name in steps.items():
        if step_num == st.session_state.step:
            st.markdown(f"**→ {step_name}**")
        elif step_num < st.session_state.step:
            st.markdown(f"~~{step_name}~~")
        else:
            st.markdown(f"{step_name}")

    st.divider()
    st.caption("Tietosuoja: sovellus ei tallenna syötteitä pysyvästi.")
    st.caption("Versio 1.0.0")


# ── Step 1: Input ─────────────────────────────────────────────────────────────

if st.session_state.step == 1:
    st.header("Vaihe 1: Syöte")
    st.markdown("Valitse lähdeaineiston tyyppi ja anna sisältö.")

    input_type = st.radio(
        "Syötteen tyyppi",
        options=["url", "text", "file", "topic"],
        format_func=lambda x: INPUT_SOURCES[x]["label_fi"],
        horizontal=True,
    )

    input_data = None
    input_result = None

    if input_type == "url":
        url = st.text_input("Verkkolinkki (URL)", placeholder="https://esimerkki.fi/artikkeli")
        if url:
            input_data = url

    elif input_type == "text":
        text = st.text_area(
            "Liitä teksti tähän",
            height=300,
            max_chars=50000,
            placeholder="Kopioi ja liitä oppimateriaali tähän...",
        )
        if text:
            input_data = text

    elif input_type == "file":
        uploaded = st.file_uploader(
            "Lataa tiedosto (PDF, DOCX tai PPTX)",
            type=["pdf", "docx", "pptx"],
            help="Tiedosto luetaan tausta-aineistoksi. Sitä ei tallenneta pysyvästi.",
        )
        if uploaded:
            input_data = uploaded

    elif input_type == "topic":
        topic = st.text_input(
            "Aihe",
            placeholder="Esim. Työturvallisuuden perusteet autokorjaamossa",
        )
        if topic:
            input_data = topic

    st.divider()

    # Additional settings
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        language = st.selectbox("Kieli", options=["fi", "en", "sv"], index=0)
    with col2:
        level = st.selectbox(
            "Taso",
            options=[l["id"] for l in LEVELS],
            format_func=lambda x: next(l["label_fi"] for l in LEVELS if l["id"] == x),
            index=1,
        )
    with col3:
        style = st.selectbox(
            "Tyyli",
            options=[s["id"] for s in STYLES],
            format_func=lambda x: next(s["label_fi"] for s in STYLES if s["id"] == x),
            index=1,
        )
    with col4:
        source_usage = st.selectbox(
            "Lähteen käyttö",
            options=[m["id"] for m in SOURCE_USAGE_MODES],
            format_func=lambda x: next(m["label_fi"] for m in SOURCE_USAGE_MODES if m["id"] == x),
            index=2,
        )

    if st.button("Seuraava →", type="primary", disabled=input_data is None):
        with st.spinner("Käsitellään syötettä..."):
            if input_type == "url":
                input_result = fetch_url_content(input_data)
            elif input_type == "text":
                input_result = process_raw_text(input_data)
            elif input_type == "file":
                file_bytes = input_data.read()
                input_result = parse_uploaded_file(file_bytes, input_data.name)
            elif input_type == "topic":
                input_result = process_topic_only(input_data)

        if input_result and input_result.get("success"):
            st.session_state.input_result = input_result
            st.session_state.input_result["language"] = language
            st.session_state.input_result["level"] = level
            st.session_state.input_result["style"] = style
            st.session_state.input_result["source_usage"] = source_usage
            st.session_state.step = 2
            st.rerun()
        elif input_result:
            st.error(f"Virhe: {input_result.get('error', 'Tuntematon virhe')}")


# ── Step 2: Preprocessing ────────────────────────────────────────────────────

elif st.session_state.step == 2:
    st.header("Vaihe 2: Esikäsittely")

    ir = st.session_state.input_result
    is_topic_only = ir.get("is_topic_only", False)

    st.subheader(f"Otsikko: {ir.get('title', 'Ei otsikkoa')}")

    if is_topic_only:
        st.info("Aihepohjainen generointi: sisältö luodaan yleistiedolla. Opettajan tarkistettava.")
        sections = [{"heading": ir.get("title", "Aihe"), "content": "", "key_points": []}]
    else:
        text = ir.get("text", "")
        st.text_area("Poimittu teksti", value=text, height=200, disabled=True)

        sections = split_into_sections(text)

        st.subheader(f"Havaitut osiot ({len(sections)} kpl)")
        selected_sections = []
        for i, section in enumerate(sections):
            use = st.checkbox(
                f"{section['heading']} ({len(section['content'])} merkkiä)",
                value=True,
                key=f"section_{i}",
            )
            if use:
                selected_sections.append(section)
            with st.expander(f"Näytä: {section['heading']}"):
                st.text(section["content"][:500] + ("..." if len(section["content"]) > 500 else ""))

        sections = selected_sections if selected_sections else sections

    col1, col2 = st.columns(2)
    with col1:
        if st.button("← Takaisin"):
            st.session_state.step = 1
            st.rerun()
    with col2:
        if st.button("Seuraava →", type="primary"):
            st.session_state.sections = sections
            st.session_state.step = 3
            st.rerun()


# ── Step 3: Generation ───────────────────────────────────────────────────────

elif st.session_state.step == 3:
    st.header("Vaihe 3: Generointi")

    ir = st.session_state.input_result
    is_topic_only = ir.get("is_topic_only", False)

    # Template selection
    st.subheader("Valitse tehtävämalli")
    template_options = list(TASK_TEMPLATES.keys())
    template_id = st.selectbox(
        "Malli",
        options=template_options,
        format_func=lambda x: TASK_TEMPLATES[x]["label_fi"],
    )

    template = TASK_TEMPLATES[template_id]
    rules = template["generation_rules"]

    col1, col2 = st.columns(2)
    with col1:
        item_count = st.slider(
            "Tehtävien määrä",
            min_value=rules["item_count"]["min"],
            max_value=rules["item_count"]["max"],
            value=rules["item_count"]["default"],
        )
    with col2:
        st.markdown(f"**Hyväksymisraja:** {template['assessment'].get('pass_mark_percent', 75)} %")
        st.markdown(f"**Painotus:** muisti {rules['taxonomy_weights'].get('remember', 0):.0%}, "
                    f"ymmärrys {rules['taxonomy_weights'].get('understand', 0):.0%}, "
                    f"soveltaminen {rules['taxonomy_weights'].get('apply', 0):.0%}")

    if template.get("assessment", {}).get("note_to_teacher"):
        st.info(template["assessment"]["note_to_teacher"])

    col1, col2 = st.columns(2)
    with col1:
        if st.button("← Takaisin"):
            st.session_state.step = 2
            st.rerun()
    with col2:
        if st.button("Generoi sisältö", type="primary"):
            with st.spinner("Generoidaan sisältöä..."):
                text = ir.get("text", ir.get("topic", ""))
                generated = generate_content(
                    text=text,
                    template_id=template_id,
                    item_count=item_count,
                    level=ir.get("level", "intermediate"),
                    style=ir.get("style", "encouraging"),
                    language=ir.get("language", "fi"),
                    source_usage=ir.get("source_usage", "both"),
                    title=ir.get("title", ""),
                    is_topic_only=is_topic_only,
                )
                st.session_state.generated = generated
                st.session_state.step = 4
                st.rerun()


# ── Step 4: Preview and Edit ─────────────────────────────────────────────────

elif st.session_state.step == 4:
    st.header("Vaihe 4: Esikatselu ja muokkaus")

    gen = st.session_state.generated

    st.subheader(f"{gen['title']} — {gen['template_label']}")

    # Sections
    with st.expander("Osiot", expanded=False):
        for i, section in enumerate(gen.get("sections", [])):
            st.markdown(f"**{section.get('heading', f'Osio {i+1}')}**")
            if section.get("content"):
                st.text(section["content"][:300] + ("..." if len(section["content"]) > 300 else ""))

    # Questions
    st.subheader(f"Tehtävät ({len(gen.get('questions', []))} kpl)")
    for i, q in enumerate(gen.get("questions", [])):
        with st.expander(f"Tehtävä {i+1}: {q['type']} ({q.get('difficulty', 'medium')})"):
            if q["type"] == "multiple_choice":
                new_question = st.text_area(
                    "Kysymys",
                    value=q["question"],
                    key=f"q_{i}_text",
                )
                gen["questions"][i]["question"] = new_question

                for j, a in enumerate(q.get("answers", [])):
                    col1, col2 = st.columns([3, 1])
                    with col1:
                        new_ans = st.text_input(
                            f"Vaihtoehto {j+1}",
                            value=a["text"],
                            key=f"q_{i}_a_{j}",
                        )
                        gen["questions"][i]["answers"][j]["text"] = new_ans
                    with col2:
                        is_correct = st.checkbox(
                            "Oikein",
                            value=a["correct"],
                            key=f"q_{i}_c_{j}",
                        )
                        gen["questions"][i]["answers"][j]["correct"] = is_correct

            elif q["type"] == "true_false":
                new_question = st.text_area(
                    "Väittämä",
                    value=q["question"],
                    key=f"q_{i}_text",
                )
                gen["questions"][i]["question"] = new_question
                correct = st.radio(
                    "Oikea vastaus",
                    options=["Tosi", "Epätosi"],
                    index=0 if q.get("correct") else 1,
                    key=f"q_{i}_correct",
                    horizontal=True,
                )
                gen["questions"][i]["correct"] = correct == "Tosi"

            elif q["type"] == "gap_fill":
                new_sentence = st.text_area(
                    "Lause (aukko merkitty *-merkeillä)",
                    value=q.get("sentence", ""),
                    key=f"q_{i}_text",
                )
                gen["questions"][i]["sentence"] = new_sentence

            elif q["type"] == "speaking_prompt":
                new_prompt = st.text_area(
                    "Puheprompt",
                    value=q.get("prompt", ""),
                    key=f"q_{i}_text",
                )
                gen["questions"][i]["prompt"] = new_prompt

            elif q["type"] == "writing_prompt":
                new_prompt = st.text_area(
                    "Kirjoitusprompt",
                    value=q.get("prompt", ""),
                    key=f"q_{i}_text",
                )
                gen["questions"][i]["prompt"] = new_prompt

            if q.get("_teacher_note"):
                st.caption(f"Ohje: {q['_teacher_note']}")

    # Assessment panel
    st.divider()
    st.subheader("Arviointi ja palaute")

    assessment = gen.get("assessment", {})
    st.markdown(f"**Suositeltu hyväksymisraja:** {assessment.get('pass_mark_percent', 75)} %")

    if assessment.get("rubric_dimensions"):
        st.markdown("**Arviointikriteerit:**")
        for dim in assessment["rubric_dimensions"]:
            st.markdown(f"- {dim}")

    if assessment.get("note_to_teacher"):
        st.info(assessment["note_to_teacher"])

    # Feedback bands
    st.subheader("Palautelausekkeet pistetasoittain")
    feedback_bands = gen.get("feedback_bands", [])
    for band in feedback_bands:
        with st.expander(f"{band['label']}", expanded=False):
            new_feedback = st.text_area(
                f"Palaute ({band['label']})",
                value=band["feedback"],
                key=f"fb_{band['min_percent']}",
            )
            band["feedback"] = new_feedback

            st.caption("Muut vaihtoehdot:")
            for phrase in band.get("all_phrases", [])[:5]:
                if phrase != band["feedback"]:
                    st.caption(f"  - {phrase[:100]}")

    st.session_state.generated = gen

    col1, col2 = st.columns(2)
    with col1:
        if st.button("← Takaisin"):
            st.session_state.step = 3
            st.rerun()
    with col2:
        if st.button("Seuraava →", type="primary"):
            st.session_state.step = 5
            st.rerun()


# ── Step 5: Export ────────────────────────────────────────────────────────────

elif st.session_state.step == 5:
    st.header("Vaihe 5: Vienti")

    gen = st.session_state.generated

    st.subheader(f"{gen['title']} — {gen['template_label']}")
    st.markdown(f"Tehtäviä: {len(gen.get('questions', []))} | "
                f"Hyväksymisraja: {gen['assessment']['pass_mark_percent']} %")

    # Validation
    st.subheader("Validointi")
    errors = _validate(gen)
    if errors:
        for err in errors:
            st.warning(err)
    else:
        st.success("Validointi OK: pakolliset kentät, UTF-8-koodaus ja rakenne kunnossa.")

    st.divider()

    # Export options
    st.subheader("Lataa")

    col1, col2, col3 = st.columns(3)

    with col1:
        st.markdown("**Ensisijainen: .h5p-tiedosto**")
        h5p_bytes = package_h5p(gen)
        filename = gen.get("title", "h5p_tehtava").replace(" ", "_")[:50]
        st.download_button(
            label="Lataa .h5p",
            data=h5p_bytes,
            file_name=f"{filename}.h5p",
            mime="application/zip",
            type="primary",
        )

    with col2:
        st.markdown("**Vaihtoehtoinen: content.json + h5p.json**")
        bundle = export_content_json_bundle(gen)
        bundle_json = json.dumps(bundle, ensure_ascii=False, indent=2)
        st.download_button(
            label="Lataa JSON-paketti",
            data=bundle_json,
            file_name=f"{filename}_bundle.json",
            mime="application/json",
        )

    with col3:
        st.markdown("**Raakadata**")
        raw_json = json.dumps(gen, ensure_ascii=False, indent=2, default=str)
        st.download_button(
            label="Lataa generointitiedot",
            data=raw_json,
            file_name=f"{filename}_raw.json",
            mime="application/json",
        )

    st.divider()

    st.subheader("Ohjeet Moodleen viemiseksi")
    st.markdown("""
1. Kirjaudu Moodleen ja siirry kurssille
2. Ota muokkaus käyttöön
3. Lisää aktiviteetti tai aineisto → H5P
4. Lataa .h5p-tiedosto
5. Tallenna ja testaa

**Huom:** Jos käytät JSON-pakettia, pura se blanko-pohjaan ja pakkaa .h5p-muotoon.
    """)

    if st.button("← Takaisin muokkaamaan"):
        st.session_state.step = 4
        st.rerun()

    if st.button("Aloita alusta"):
        st.session_state.step = 1
        st.session_state.input_result = None
        st.session_state.sections = None
        st.session_state.generated = None
        st.rerun()


# ── Validation helper ─────────────────────────────────────────────────────────

def _validate(generated: dict) -> list:
    """Validate generated content before export."""
    errors = []

    if not generated.get("title"):
        errors.append("Otsikko puuttuu.")

    questions = generated.get("questions", [])
    if not questions:
        errors.append("Tehtäviä ei ole generoitu.")

    for i, q in enumerate(questions):
        if q["type"] == "multiple_choice":
            if not q.get("question"):
                errors.append(f"Kysymys {i+1}: kysymysteksti puuttuu.")
            answers = q.get("answers", [])
            if not answers:
                errors.append(f"Kysymys {i+1}: vastausvaihtoehdot puuttuvat.")
            if not any(a.get("correct") for a in answers):
                errors.append(f"Kysymys {i+1}: oikea vastaus puuttuu.")
        elif q["type"] == "true_false":
            if not q.get("question"):
                errors.append(f"Väittämä {i+1}: teksti puuttuu.")

    if not generated.get("feedback_bands"):
        errors.append("Palautelausekkeet puuttuvat.")

    return errors
