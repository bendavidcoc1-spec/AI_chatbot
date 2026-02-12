from pydantic import BaseModel, Field
from typing import Optional


class LoginRequest(BaseModel):
    employee_id: str = Field(..., min_length=5, max_length=10)


class LoginResponse(BaseModel):
    success: bool
    message: str
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    department: Optional[str] = None
    token: Optional[str] = None


class IssueRequest(BaseModel):
    employee_id: str
    issue_description: str = Field(..., min_length=10, max_length=5000)


class IssueResponse(BaseModel):
    found: bool
    category: str
    solution: str
    priority: str
    fix_id: Optional[str] = None
    confidence: float = 0.0


class ResolutionRequest(BaseModel):
    employee_id: str
    issue_description: str
    category: Optional[str] = None
    fix_id: Optional[str] = None
    was_resolved: bool
    feedback: Optional[str] = None


class TicketResponse(BaseModel):
    success: bool
    ticket_id: str
    message: str