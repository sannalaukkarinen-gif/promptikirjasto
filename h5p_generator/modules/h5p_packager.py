"""
H5P Packager Module
Builds H5P-compatible content.json structures and packages them into .h5p (zip) files.

Supports 4 logical content types:
  - column_or_interactive_book (Interactive Book with Column chapters)
  - audio_plus_questions (Dictation)
  - recording_or_prompt (Questionnaire)
  - long_answer_plus_rubric (Essay)
"""

import json
import os
import uuid
import zipfile
import io
import copy
from typing import Optional

from h5p_generator.config import BASE_TEMPLATES, TASK_TEMPLATES


def _uuid() -> str:
    """Generate a new UUID for H5P subContentId."""
    return str(uuid.uuid4())


# ── H5P.json metadata templates ──────────────────────────────────────────────

H5P_JSON_TEMPLATES = {
    "text_tasks_v1": {
        "title": "",
        "language": "fi",
        "mainLibrary": "H5P.InteractiveBook",
        "embedTypes": ["div"],
        "license": "U",
        "defaultLanguage": "fi",
        "preloadedDependencies": [
            {"machineName": "H5P.InteractiveBook", "majorVersion": 1, "minorVersion": 11},
            {"machineName": "H5P.Column", "majorVersion": 1, "minorVersion": 18},
            {"machineName": "H5P.AdvancedText", "majorVersion": 1, "minorVersion": 1},
            {"machineName": "H5P.QuestionSet", "majorVersion": 1, "minorVersion": 20},
            {"machineName": "H5P.MultiChoice", "majorVersion": 1, "minorVersion": 16},
            {"machineName": "H5P.TrueFalse", "majorVersion": 1, "minorVersion": 8},
            {"machineName": "H5P.Blanks", "majorVersion": 1, "minorVersion": 14},
            {"machineName": "FontAwesome", "majorVersion": 4, "minorVersion": 5},
        ],
    },
    "listening_v1": {
        "title": "",
        "language": "fi",
        "mainLibrary": "H5P.Dictation",
        "embedTypes": ["div"],
        "license": "U",
        "defaultLanguage": "fi",
        "preloadedDependencies": [
            {"machineName": "H5P.Dictation", "majorVersion": 1, "minorVersion": 3},
            {"machineName": "H5P.Audio", "majorVersion": 1, "minorVersion": 5},
            {"machineName": "FontAwesome", "majorVersion": 4, "minorVersion": 5},
        ],
    },
    "speaking_v1": {
        "title": "",
        "language": "fi",
        "mainLibrary": "H5P.Questionnaire",
        "embedTypes": ["div"],
        "license": "U",
        "defaultLanguage": "fi",
        "preloadedDependencies": [
            {"machineName": "H5P.Questionnaire", "majorVersion": 1, "minorVersion": 3},
            {"machineName": "H5P.OpenEndedQuestion", "majorVersion": 1, "minorVersion": 0},
            {"machineName": "H5P.SimpleMultiChoice", "majorVersion": 1, "minorVersion": 1},
            {"machineName": "FontAwesome", "majorVersion": 4, "minorVersion": 5},
        ],
    },
    "writing_v1": {
        "title": "",
        "language": "fi",
        "mainLibrary": "H5P.Essay",
        "embedTypes": ["div"],
        "license": "U",
        "defaultLanguage": "fi",
        "preloadedDependencies": [
            {"machineName": "H5P.Essay", "majorVersion": 1, "minorVersion": 5},
            {"machineName": "FontAwesome", "majorVersion": 4, "minorVersion": 5},
        ],
    },
}


# ── Content builders per logical type ─────────────────────────────────────────

def build_interactive_book_content(generated: dict) -> dict:
    """
    Build content.json for H5P.InteractiveBook.
    Maps to logical_content_type: column_or_interactive_book

    Structure:
    $.showCoverPage
    $.bookCover.coverDescription
    $.chapters[i].library = "H5P.Column 1.18"
    $.chapters[i].params.content[j].content.library = "H5P.AdvancedText 1.1" | "H5P.QuestionSet 1.20"
    """
    chapters = []

    # Build chapters from sections
    sections = generated.get("sections", [])
    questions = generated.get("questions", [])
    feedback_bands = generated.get("feedback_bands", [])
    assessment = generated.get("assessment", {})

    # Distribute questions across sections
    q_per_section = _distribute_questions(questions, len(sections) if sections else 1)

    for i, section in enumerate(sections):
        content_blocks = []

        # Text block
        text_html = _section_to_html(section)
        content_blocks.append({
            "useSeparator": "auto",
            "content": {
                "library": "H5P.AdvancedText 1.1",
                "subContentId": _uuid(),
                "metadata": {"title": section.get("heading", f"Osio {i+1}"), "contentType": "Text", "license": "U"},
                "params": {
                    "text": text_html,
                },
            },
        })

        # Question set block for this section
        section_questions = q_per_section[i] if i < len(q_per_section) else []
        if section_questions:
            question_set = _build_question_set(section_questions, assessment, feedback_bands, i)
            content_blocks.append({
                "useSeparator": "auto",
                "content": question_set,
            })

        chapter = {
            "library": "H5P.Column 1.18",
            "subContentId": _uuid(),
            "metadata": {
                "title": section.get("heading", f"Luku {i+1}"),
                "contentType": "Column",
                "license": "U",
            },
            "params": {
                "content": content_blocks,
            },
        }
        chapters.append(chapter)

    # Add assessment summary chapter
    assessment_chapter = _build_assessment_chapter(assessment, feedback_bands, generated.get("template_label", ""))
    chapters.append(assessment_chapter)

    content = {
        "showCoverPage": True,
        "bookCover": {
            "coverDescription": f"<p>{_escape_html(generated.get('title', 'H5P-tehtävä'))}</p>",
        },
        "chapters": chapters,
    }

    return content


def build_dictation_content(generated: dict) -> dict:
    """
    Build content.json for H5P.Dictation.
    Maps to logical_content_type: audio_plus_questions
    """
    sentences = []
    questions = generated.get("questions", [])
    feedback_bands = generated.get("feedback_bands", [])

    for q in questions:
        if q["type"] in ("multiple_choice", "true_false"):
            # Use question text as dictation sentence
            text = q.get("question", "")
            # Clean HTML and question markers
            text = text.replace("Väittämä: ", "").replace("Mikä seuraavista väittämistä pitää paikkansa? (Aihe: ", "")
            text = text.rstrip(")")
            sentences.append({
                "description": f"<p>Kuuntele ja kirjoita lause {len(sentences)+1}</p>",
                "text": text[:200],
            })

    # Build overall feedback
    overall_feedback = []
    for band in feedback_bands:
        overall_feedback.append({
            "from": band["min_percent"],
            "to": band["max_percent"],
            "feedback": band["feedback"],
        })

    content = {
        "taskDescription": f"<p>{_escape_html(generated.get('title', 'Kuuntelutehtävä'))}</p>"
                           f"<p><em>Opettaja: lisää äänitiedosto tähän tehtävään ennen käyttöönottoa.</em></p>",
        "sentences": sentences if sentences else [{"description": "<p>Lause 1</p>", "text": "Esimerkkilause"}],
        "overallFeedback": overall_feedback,
        "behaviour": {
            "tries": 3,
            "typoFactor": "50",
        },
        "media": {},
    }

    return content


def build_questionnaire_content(generated: dict) -> dict:
    """
    Build content.json for H5P.Questionnaire.
    Maps to logical_content_type: recording_or_prompt (speaking practice)
    """
    elements = []
    questions = generated.get("questions", [])

    for q in questions:
        if q["type"] == "speaking_prompt":
            # Speaking prompt as OpenEndedQuestion
            elements.append({
                "requiredField": False,
                "library": {
                    "library": "H5P.OpenEndedQuestion 1.0",
                    "subContentId": _uuid(),
                    "metadata": {"title": f"Puhetehtävä {q['index']+1}", "contentType": "Open Ended Question", "license": "U"},
                    "params": {
                        "question": f"<p>{_escape_html(q.get('prompt', ''))}</p>",
                        "placeholderText": "Kirjoita muistiinpanosi tähän tai nauhoita puheesi erikseen.",
                        "inputRows": "3",
                    },
                },
            })
            # Self-reflection as SimpleMultiChoice
            reflections = q.get("self_reflection", [])
            if reflections:
                alternatives = []
                for r in reflections:
                    alternatives.append({"text": f"<p>{_escape_html(r)}</p>"})
                elements.append({
                    "requiredField": False,
                    "library": {
                        "library": "H5P.SimpleMultiChoice 1.1",
                        "subContentId": _uuid(),
                        "metadata": {"title": "Itsearviointi", "contentType": "Simple Multi Choice", "license": "U"},
                        "params": {
                            "question": "<p>Arvioi omaa suoritustasi:</p>",
                            "inputType": "checkbox",
                            "alternatives": alternatives,
                        },
                    },
                })
        else:
            # Fallback: convert any question to open-ended prompt
            elements.append({
                "requiredField": False,
                "library": {
                    "library": "H5P.OpenEndedQuestion 1.0",
                    "subContentId": _uuid(),
                    "metadata": {"title": f"Tehtävä {q['index']+1}", "contentType": "Open Ended Question", "license": "U"},
                    "params": {
                        "question": f"<p>{_escape_html(q.get('prompt', q.get('question', '')))}</p>",
                        "placeholderText": "Kirjoita vastauksesi tähän.",
                        "inputRows": "3",
                    },
                },
            })

    if not elements:
        elements.append({
            "requiredField": False,
            "library": {
                "library": "H5P.OpenEndedQuestion 1.0",
                "subContentId": _uuid(),
                "metadata": {"title": "Puhetehtävä", "contentType": "Open Ended Question", "license": "U"},
                "params": {
                    "question": "<p>Harjoittele puhumista tästä aiheesta.</p>",
                    "placeholderText": "Muistiinpanot",
                    "inputRows": "3",
                },
            },
        })

    content = {
        "questionnaireElements": elements,
        "successScreenOptions": {
            "enableSuccessScreen": True,
            "successScreenImage": {},
            "successMessage": "<p>Kiitos vastauksistasi!</p>",
        },
        "uiElements": {
            "buttonLabels": {
                "prevLabel": "Edellinen",
                "nextLabel": "Seuraava",
                "submitLabel": "Lähetä",
            },
            "requiredMessage": "Tämä kenttä on pakollinen",
            "requiredText": "*",
            "submitScreenTitle": "Valmis!",
        },
    }

    return content


def build_essay_content(generated: dict) -> dict:
    """
    Build content.json for H5P.Essay.
    Maps to logical_content_type: long_answer_plus_rubric (writing practice)
    """
    questions = generated.get("questions", [])
    assessment = generated.get("assessment", {})
    feedback_bands = generated.get("feedback_bands", [])

    # Get first writing prompt or use generic
    prompt = ""
    outline = []
    checklist = []
    rubric_dims = []

    for q in questions:
        if q["type"] == "writing_prompt":
            prompt = q.get("prompt", "")
            outline = q.get("outline_scaffold", [])
            checklist = q.get("self_checklist", [])
            rubric_dims = q.get("rubric_dimensions", [])
            break

    if not prompt:
        prompt = f"Kirjoita lyhyt teksti aiheesta: {generated.get('title', 'aihe')}"

    # Build task description with rubric
    task_parts = [f"<p><strong>{_escape_html(prompt)}</strong></p>"]
    if outline:
        task_parts.append("<p><strong>Rakenne-ehdotus:</strong></p><ul>")
        for item in outline:
            task_parts.append(f"<li>{_escape_html(item)}</li>")
        task_parts.append("</ul>")
    if checklist:
        task_parts.append("<p><strong>Tarkistuslista:</strong></p><ul>")
        for item in checklist:
            task_parts.append(f"<li>{_escape_html(item)}</li>")
        task_parts.append("</ul>")
    if rubric_dims:
        task_parts.append("<p><strong>Arviointikriteerit:</strong></p><ul>")
        for dim in rubric_dims:
            name = dim.get("name", dim) if isinstance(dim, dict) else str(dim)
            max_pts = dim.get("max_points", 5) if isinstance(dim, dict) else 5
            task_parts.append(f"<li>{_escape_html(name)}: 0–{max_pts} pistettä</li>")
        task_parts.append("</ul>")

    task_description = "\n".join(task_parts)

    # Build overall feedback
    overall_feedback = []
    for band in feedback_bands:
        overall_feedback.append({
            "from": band["min_percent"],
            "to": band["max_percent"],
            "feedback": band["feedback"],
        })

    content = {
        "taskDescription": task_description,
        "placeholderText": "Kirjoita vastauksesi tähän...",
        "solution": {
            "introduction": "<p>Mallivastauksen rakenne:</p>",
            "sample": "<p><em>Opettaja: lisää mallivastaus tähän.</em></p>",
        },
        "overallFeedback": overall_feedback if overall_feedback else [
            {"from": 0, "to": 100, "feedback": "Kiitos vastauksestasi!"},
        ],
        "behaviour": {
            "ignoreScoring": True,
            "minimumLength": 50,
            "maximumLength": 5000,
            "percentagePassing": assessment.get("pass_mark_percent", 75),
        },
    }

    return content


# ── Helper builders ───────────────────────────────────────────────────────────

def _build_question_set(questions: list, assessment: dict, feedback_bands: list, section_index: int) -> dict:
    """Build an H5P.QuestionSet from a list of generated questions."""
    h5p_questions = []

    for q in questions:
        if q["type"] == "multiple_choice":
            h5p_q = _build_multichoice_h5p(q)
        elif q["type"] == "true_false":
            h5p_q = _build_truefalse_h5p(q)
        elif q["type"] == "gap_fill":
            h5p_q = _build_blanks_h5p(q)
        else:
            h5p_q = _build_multichoice_h5p(q)

        h5p_questions.append(h5p_q)

    # Build overall feedback for this question set
    overall_feedback = []
    for band in feedback_bands:
        overall_feedback.append({
            "from": band["min_percent"],
            "to": band["max_percent"],
            "feedback": band["feedback"],
        })

    return {
        "library": "H5P.QuestionSet 1.20",
        "subContentId": _uuid(),
        "metadata": {
            "title": f"Tehtävät (osio {section_index + 1})",
            "contentType": "Question Set",
            "license": "U",
        },
        "params": {
            "introPage": {
                "showIntroPage": False,
            },
            "progressType": "dots",
            "passPercentage": assessment.get("pass_mark_percent", 75),
            "questions": h5p_questions,
            "endGame": {
                "showResultPage": True,
                "showSolutionButton": True,
                "showRetryButton": True,
                "noResultMessage": "Tehtävä suoritettu",
                "message": "Tuloksesi: @score/@total",
                "overallFeedback": overall_feedback,
            },
            "override": {
                "showSolutionButton": "on",
                "retryButton": "on",
            },
            "texts": {
                "prevButton": "Edellinen",
                "nextButton": "Seuraava",
                "finishButton": "Valmis",
                "submitButton": "Lähetä",
                "textualProgress": "Kysymys: @current / @total",
                "scoreBarLabel": "Sait :num pistettä :total:sta",
            },
        },
    }


def _build_multichoice_h5p(q: dict) -> dict:
    """Build H5P.MultiChoice question object."""
    answers = []
    for a in q.get("answers", []):
        answers.append({
            "text": f"<div>{_escape_html(a['text'])}</div>",
            "correct": a["correct"],
            "tipsAndFeedback": {
                "chosenFeedback": f"<div>{_escape_html(a.get('feedback_chosen', ''))}</div>",
                "notChosenFeedback": f"<div>{_escape_html(a.get('feedback_not_chosen', ''))}</div>",
                "tip": "",
            },
        })

    return {
        "library": "H5P.MultiChoice 1.16",
        "subContentId": _uuid(),
        "metadata": {
            "title": f"Kysymys {q.get('index', 0) + 1}",
            "contentType": "Multiple Choice",
            "license": "U",
        },
        "params": {
            "question": f"<p>{_escape_html(q['question'])}</p>",
            "answers": answers,
            "behaviour": {
                "singleAnswer": True,
                "enableRetry": True,
                "enableSolutionsButton": True,
                "enableCheckButton": True,
                "type": "auto",
                "confirmCheckDialog": False,
                "confirmRetryDialog": False,
                "autoCheck": False,
                "passPercentage": 100,
                "showSolutionsRequiresInput": True,
            },
            "UI": {
                "checkAnswerButton": "Tarkista",
                "submitAnswerButton": "Lähetä",
                "showSolutionButton": "Näytä vastaus",
                "tryAgainButton": "Yritä uudelleen",
                "tipsLabel": "Vihje",
                "scoreBarLabel": "Sait :num pistettä :total:sta",
                "tipAvailable": "Vihje saatavilla",
                "feedbackAvailable": "Palaute saatavilla",
                "readFeedback": "Lue palaute",
                "wrongAnswer": "Väärä vastaus",
                "correctAnswer": "Oikea vastaus",
                "shouldCheck": "Olisi pitänyt valita",
                "shouldNotCheck": "Ei olisi pitänyt valita",
                "noInput": "Vastaa kysymykseen",
            },
        },
    }


def _build_truefalse_h5p(q: dict) -> dict:
    """Build H5P.TrueFalse question object."""
    return {
        "library": "H5P.TrueFalse 1.8",
        "subContentId": _uuid(),
        "metadata": {
            "title": f"Tosi/epätosi {q.get('index', 0) + 1}",
            "contentType": "True/False Question",
            "license": "U",
        },
        "params": {
            "question": f"<p>{_escape_html(q['question'])}</p>",
            "correct": "true" if q.get("correct", True) else "false",
            "l10n": {
                "trueText": "Tosi",
                "falseText": "Epätosi",
                "score": "Sait @score pistettä @total:sta",
                "checkAnswer": "Tarkista",
                "showSolutionButton": "Näytä vastaus",
                "tryAgain": "Yritä uudelleen",
                "wrongAnswerMessage": "Väärä vastaus",
                "correctAnswerMessage": "Oikea vastaus",
            },
            "behaviour": {
                "enableRetry": True,
                "enableSolutionsButton": True,
                "enableCheckButton": True,
                "confirmCheckDialog": False,
                "confirmRetryDialog": False,
            },
            "feedbacks": {
                "correct": f"<p>{_escape_html(q.get('feedback_correct', 'Oikein!'))}</p>",
                "wrong": f"<p>{_escape_html(q.get('feedback_incorrect', 'Väärin. Tarkista materiaalista.'))}</p>",
            },
        },
    }


def _build_blanks_h5p(q: dict) -> dict:
    """Build H5P.Blanks (fill in the blanks) question object."""
    return {
        "library": "H5P.Blanks 1.14",
        "subContentId": _uuid(),
        "metadata": {
            "title": f"Aukko {q.get('index', 0) + 1}",
            "contentType": "Fill in the Blanks",
            "license": "U",
        },
        "params": {
            "text": f"<p>{_escape_html(q.get('context', ''))}</p>",
            "questions": [q.get("sentence", "")],
            "overallFeedback": [
                {"from": 0, "to": 100, "feedback": ""},
            ],
            "showSolutions": "Show solution",
            "tryAgain": "Retry",
            "checkAnswer": "Check",
            "notFilledOut": "Please fill in all blanks",
            "behaviour": {
                "enableRetry": True,
                "enableSolutionsButton": True,
                "enableCheckButton": True,
                "autoCheck": False,
                "caseSensitive": False,
                "showSolutionsRequiresInput": True,
                "separateLines": False,
                "acceptSpellingErrors": True,
            },
        },
    }


def _build_assessment_chapter(assessment: dict, feedback_bands: list, template_label: str) -> dict:
    """Build a summary/assessment chapter at the end of the book."""
    html_parts = [
        f"<h2>Arviointi ja palaute</h2>",
        f"<p><strong>Tehtävämalli:</strong> {_escape_html(template_label)}</p>",
        f"<p><strong>Suositeltu hyväksymisraja:</strong> {assessment.get('pass_mark_percent', 75)} %</p>",
    ]

    if assessment.get("note_to_teacher"):
        html_parts.append(f"<p><em>{_escape_html(assessment['note_to_teacher'])}</em></p>")

    if assessment.get("rubric_dimensions"):
        html_parts.append("<p><strong>Arviointikriteerit:</strong></p><ul>")
        for dim in assessment["rubric_dimensions"]:
            html_parts.append(f"<li>{_escape_html(str(dim))}</li>")
        html_parts.append("</ul>")

    html_parts.append("<h3>Palaute pistetasoittain</h3>")
    for band in feedback_bands:
        html_parts.append(
            f"<p><strong>{_escape_html(band['label'])}:</strong> {_escape_html(band['feedback'])}</p>"
        )

    html_parts.append(
        "<p><em>Opettaja: voit muokata palautteita ja pisterajoja ennen julkaisua.</em></p>"
    )

    return {
        "library": "H5P.Column 1.18",
        "subContentId": _uuid(),
        "metadata": {
            "title": "Arviointi",
            "contentType": "Column",
            "license": "U",
        },
        "params": {
            "content": [
                {
                    "useSeparator": "auto",
                    "content": {
                        "library": "H5P.AdvancedText 1.1",
                        "subContentId": _uuid(),
                        "metadata": {"title": "Arviointisivu", "contentType": "Text", "license": "U"},
                        "params": {
                            "text": "\n".join(html_parts),
                        },
                    },
                },
            ],
        },
    }


def _distribute_questions(questions: list, num_sections: int) -> list:
    """Distribute questions evenly across sections."""
    if num_sections <= 0:
        return [questions]
    per_section = max(1, len(questions) // num_sections)
    result = []
    start = 0
    for i in range(num_sections):
        if i == num_sections - 1:
            result.append(questions[start:])
        else:
            result.append(questions[start:start + per_section])
            start += per_section
    return result


def _section_to_html(section: dict) -> str:
    """Convert a section dict to HTML."""
    heading = section.get("heading", "")
    content = section.get("content", "")

    html = f"<h2>{_escape_html(heading)}</h2>\n"

    paragraphs = content.split("\n\n") if content else []
    for para in paragraphs:
        para = para.strip()
        if para:
            html += f"<p>{_escape_html(para)}</p>\n"

    key_points = section.get("key_points", [])
    if key_points:
        html += "<p><strong>Ydinkohdat:</strong></p>\n<ul>\n"
        for kp in key_points[:5]:
            html += f"<li>{_escape_html(kp)}</li>\n"
        html += "</ul>\n"

    return html


def _escape_html(text: str) -> str:
    """Escape HTML special characters."""
    if not text:
        return ""
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#x27;")
    )


# ── Package builder ──────────────────────────────────────────────────────────

def build_content_json(generated: dict) -> dict:
    """
    Build the content.json based on the template's base_template_id.
    """
    template_id = generated.get("template_id", "basics_understanding")
    template = TASK_TEMPLATES.get(template_id, {})
    base_id = template.get("packaging", {}).get("base_template_id", "text_tasks_v1")

    if base_id == "text_tasks_v1":
        return build_interactive_book_content(generated)
    elif base_id == "listening_v1":
        return build_dictation_content(generated)
    elif base_id == "speaking_v1":
        return build_questionnaire_content(generated)
    elif base_id == "writing_v1":
        return build_essay_content(generated)
    else:
        return build_interactive_book_content(generated)


def build_h5p_json(generated: dict) -> dict:
    """Build the h5p.json metadata file."""
    template_id = generated.get("template_id", "basics_understanding")
    template = TASK_TEMPLATES.get(template_id, {})
    base_id = template.get("packaging", {}).get("base_template_id", "text_tasks_v1")

    h5p_meta = copy.deepcopy(H5P_JSON_TEMPLATES.get(base_id, H5P_JSON_TEMPLATES["text_tasks_v1"]))
    h5p_meta["title"] = generated.get("title", "H5P-tehtävä")

    return h5p_meta


def package_h5p(generated: dict, blanko_path: Optional[str] = None) -> bytes:
    """
    Package generated content into an .h5p file (ZIP).

    If blanko_path is provided, uses it as skeleton and replaces content.json.
    Otherwise, builds from scratch.

    Returns: bytes of the .h5p zip file
    """
    content_json = build_content_json(generated)
    h5p_json = build_h5p_json(generated)

    buffer = io.BytesIO()

    if blanko_path and os.path.exists(blanko_path):
        # Use blanko as skeleton
        with zipfile.ZipFile(blanko_path, "r") as src_zip:
            with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as dst_zip:
                for item in src_zip.infolist():
                    if item.filename == "content/content.json":
                        dst_zip.writestr(
                            "content/content.json",
                            json.dumps(content_json, ensure_ascii=False, indent=2),
                        )
                    elif item.filename == "h5p.json":
                        dst_zip.writestr(
                            "h5p.json",
                            json.dumps(h5p_json, ensure_ascii=False, indent=2),
                        )
                    else:
                        dst_zip.writestr(item, src_zip.read(item.filename))
    else:
        # Build from scratch
        with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr(
                "h5p.json",
                json.dumps(h5p_json, ensure_ascii=False, indent=2),
            )
            zf.writestr(
                "content/content.json",
                json.dumps(content_json, ensure_ascii=False, indent=2),
            )

    return buffer.getvalue()


def export_content_json_bundle(generated: dict) -> dict:
    """
    Export as content.json + h5p.json bundle (dict of filename -> content).
    For cases where teacher wants to package manually.
    """
    return {
        "content.json": build_content_json(generated),
        "h5p.json": build_h5p_json(generated),
    }
