import re
from config import EMPLOYEE_ID_PATTERN


def validate_employee_id(emp_id: str) -> bool:
    if not emp_id or not isinstance(emp_id, str):
        return False
    return bool(re.match(EMPLOYEE_ID_PATTERN, emp_id.upper()))


def validate_issue_text(text: str) -> bool:
    if not text or not isinstance(text, str):
        return False
    length = len(text.strip())
    return 10 <= length <= 5000