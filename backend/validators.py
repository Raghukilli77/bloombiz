import re
from typing import Any

PHONE_RE = re.compile(r"^\+?[0-9\s\-()]{7,20}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

BUSINESS_FIELDS: list[tuple[str, str]] = [
    ("business_name", "What is your business name?"),
    ("category", "Which business category fits best (e.g. Gyms and fitness centres, Restaurants, Retail shops)?"),
    ("city", "Which city is your business located in?"),
    ("service_area", "What service area or localities do you cover?"),
    ("phone", "What is your business phone or WhatsApp number?"),
    ("email", "What is your business email address?"),
    ("services", "What products or services do you offer (comma-separated)?"),
]

PROVIDER_FIELDS: list[tuple[str, str]] = [
    ("full_name", "What is your full name?"),
    ("category", "What is your service category (e.g. Electricians, Plumbers, Web developers)?"),
    ("phone", "What is your phone or WhatsApp number?"),
    ("city", "Which city are you based in?"),
    ("service_area", "Which areas or cities do you serve?"),
    ("experience", "How many years of experience do you have?"),
    ("description", "Briefly describe your services and expertise."),
    ("availability", "What is your availability (e.g. Mon-Sat 9am-7pm, Weekends)?"),
]

STUDENT_FIELDS: list[tuple[str, str]] = [
    ("full_name", "What is your full name?"),
    ("college", "Which college or university do you attend?"),
    ("degree", "What degree are you pursuing (e.g. B.Tech, MBA, B.Sc)?"),
    ("department", "Which department or branch (e.g. CSE, ECE, Mechanical)?"),
    ("year_of_study", "What is your current year of study (e.g. 3rd Year)?"),
    ("skills", "What are your key skills (comma-separated)?"),
    ("interests", "What are your areas of interest (comma-separated)?"),
    ("career_preferences", "What are your career preferences?"),
    ("internship_preferences", "What kind of internships are you looking for?"),
]


def validate_field(field: str, value: Any) -> tuple[bool, str | None]:
    if value is None:
        return False, f"{field.replace('_', ' ').title()} is required."
    text = str(value).strip()
    if not text:
        return False, f"{field.replace('_', ' ').title()} cannot be empty."

    if field == "phone":
        digits = re.sub(r"\D", "", text)
        if not PHONE_RE.match(text) or len(digits) < 7:
            return False, "Please provide a valid phone number (at least 7 digits)."

    if field == "email":
        if not EMAIL_RE.match(text):
            return False, "Please provide a valid email address."

    return True, None


def get_workflow_fields(workflow: str) -> list[tuple[str, str]]:
    if workflow == "business_registration":
        return BUSINESS_FIELDS
    if workflow == "provider_registration":
        return PROVIDER_FIELDS
    if workflow == "student_registration":
        return STUDENT_FIELDS
    return []


def next_missing_field(workflow: str, collected: dict[str, Any]) -> tuple[str, str] | None:
    for field, prompt in get_workflow_fields(workflow):
        val = collected.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            return field, prompt
    return None


def format_summary(workflow: str, collected: dict[str, Any]) -> str:
    fields = get_workflow_fields(workflow)
    lines = ["Here is your registration summary:"]
    for field, _ in fields:
        label = field.replace("_", " ").title()
        lines.append(f"- {label}: {collected.get(field, '')}")
    if workflow == "provider_registration" and collected.get("pricing"):
        lines.append(f"- Pricing: {collected['pricing']}")
    lines.append("\nPlease reply 'confirm' to save this to BloomBiz, or tell me what you'd like to change.")
    return "\n".join(lines)
