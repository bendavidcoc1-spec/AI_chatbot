from contextlib import asynccontextmanager
from datetime import datetime
from typing import Optional
import uuid

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import (
    EMPLOYEES_FILE, COMMON_FIXES_FILE, TICKETS_FILE,
    ADMIN_KEY, GOOGLE_API_KEY, PRIORITY_CONFIG
)
from models import (
    LoginRequest, LoginResponse, IssueRequest, IssueResponse,
    ResolutionRequest, TicketResponse
)
from services.employee_service import EmployeeService
from services.fix_matcher import FixMatcher
from services.ticket_service import TicketService
from services.text_processor import TextProcessor
from services.ai_service import AIService
from utils.validators import validate_employee_id, validate_issue_text
from utils.sanitizers import sanitize_text, clean_text_for_ai

employee_service = None
fix_matcher = None
ticket_service = None
text_processor = None
ai_service = None


def calculate_issue_priority(
    issue_text: str,
    category: str,
    suggested_fix_id: Optional[str] = None
) -> str:
    issue_lower = issue_text.lower()
    
    has_blocking_keyword = any(
        keyword in issue_lower 
        for keyword in PRIORITY_CONFIG["BLOCKING_KEYWORDS"]
    )
    
    if category in PRIORITY_CONFIG["CRITICAL_CATEGORIES"]:
        return "HIGH"
    
    if category in PRIORITY_CONFIG["MEDIUM_CATEGORIES"]:
        priority = "MEDIUM"
    elif category in PRIORITY_CONFIG["LOW_CATEGORIES"]:
        priority = "LOW"
    else:
        priority = "MEDIUM"
    
    if has_blocking_keyword:
        return "HIGH"
    
    if suggested_fix_id is not None:
        return "HIGH"
    
    return priority


@asynccontextmanager
async def lifespan(app: FastAPI):
    global employee_service, fix_matcher, ticket_service, text_processor, ai_service
    
    print("\n" + "="*80)
    print("🚀 STARTING EMPLOYEE SUPPORT AI SERVER")
    print("="*80)
    
    try:
        employee_service = EmployeeService(EMPLOYEES_FILE)
        fix_matcher = FixMatcher(COMMON_FIXES_FILE)
        ticket_service = TicketService(TICKETS_FILE)
        text_processor = TextProcessor()
        ai_service = AIService(GOOGLE_API_KEY)
        
        print(f"✓ AI Service: {'Available' if ai_service.is_available else 'Unavailable'}")
        print("="*80 + "\n")
        
    except Exception as e:
        print(f"ERROR: Failed to initialize: {e}")
        raise
    
    yield
    
    print("\n🛑 SHUTTING DOWN SERVER\n")


app = FastAPI(
    title="Employee Support AI",
    description="AI-powered employee support system",
    version="2.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "employees": employee_service.count_employees() if employee_service else 0,
        "ai_available": ai_service.is_available if ai_service else False,
    }


@app.get("/")
async def root():
    return {
        "message": "Employee Support AI v2.1",
        "docs": "/docs"
    }


@app.post("/api/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    try:
        if not validate_employee_id(req.employee_id):
            return LoginResponse(
                success=False,
                message="Invalid Employee ID format. Use EMP001-EMP999999"
            )
        
        employee = employee_service.get_employee(req.employee_id)
        if not employee:
            return LoginResponse(
                success=False,
                message=f"Employee ID '{req.employee_id}' not found"
            )
        
        token = str(uuid.uuid4())
        return LoginResponse(
            success=True,
            message="Login successful",
            employee_id=req.employee_id,
            employee_name=employee.get("name"),
            department=employee.get("department"),
            token=token
        )
        
    except Exception as e:
        return LoginResponse(success=False, message=f"Error: {str(e)}")


@app.post("/api/issue", response_model=IssueResponse)
async def submit_issue(req: IssueRequest):
    try:
        if not validate_employee_id(req.employee_id):
            raise HTTPException(status_code=400, detail="Invalid Employee ID")
        
        if not employee_service.get_employee(req.employee_id):
            raise HTTPException(status_code=404, detail="Employee not found")
        
        if not validate_issue_text(req.issue_description):
            raise HTTPException(status_code=400, detail="Issue must be 10-5000 chars")
        
        sanitized_text = sanitize_text(req.issue_description)
        normalized_words = text_processor.normalize_text(sanitized_text)
        
        fix = fix_matcher.find_match(normalized_words)
        
        if fix:
            return IssueResponse(
                found=True,
                category=fix.get("category", "Unknown"),
                solution=fix.get("response_template", ""),
                priority=fix.get("priority", "MEDIUM"),
                fix_id=fix.get("id"),
                confidence=1.0
            )
        
        ai_response = await ai_service.classify_issue(
            clean_text_for_ai(sanitized_text),
            department=employee_service.get_employee(req.employee_id).get("department", "General")
        )
        
        return IssueResponse(
            found=False,
            category=ai_response.get("category", "Other"),
            solution=ai_response.get("solution", "Please contact IT support."),
            priority=ai_response.get("priority", "MEDIUM"),
            fix_id=None,
            confidence=ai_response.get("confidence", 0.7)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/resolution", response_model=TicketResponse)
async def check_resolution(req: ResolutionRequest):
    """Step 3: Resolution Check & Ticket Creation"""
    try:
        # Validate employee
        if not validate_employee_id(req.employee_id):
            raise HTTPException(status_code=400, detail="Invalid Employee ID")
        
        employee = employee_service.get_employee(req.employee_id)
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        # CASE 1: Issue WAS RESOLVED
        if req.was_resolved:
            print(f"✓ Issue marked as resolved: {req.employee_id}")
            return TicketResponse(
                success=True,
                ticket_id="",
                message="Great! Glad we could help."
            )
        
        # CASE 2: Issue NOT RESOLVED - Create Ticket
        print(f"✗ Issue NOT resolved - creating ticket: {req.employee_id}")
        
        # IMPORTANT: Use the category from request OR fix category
        category = req.category if req.category else "Other"
        
        # Calculate priority
        priority = calculate_issue_priority(
            issue_text=req.issue_description,
            category=category,
            suggested_fix_id=req.fix_id
        )
        
        print(f"  Category: {category}, Priority: {priority}")
        
        # Create ticket with unique ID
        ticket_id = f"TKT-{uuid.uuid4().hex[:8].upper()}"
        
        ticket = {
            "ticket_id": ticket_id,
            "employee_id": req.employee_id,
            "employee_name": employee.get("name", "Unknown"),
            "department": employee.get("department", "General"),
            "issue_description": req.issue_description,
            "suggested_fix_id": req.fix_id,
            "suggested_fix_category": category,
            "user_feedback": req.feedback,
            "priority": priority,
            "status": "OPEN",
            "created_at": datetime.now().isoformat(),
            "resolved_at": None,
            "admin_notes": None,
        }
        
        # Save ticket - use await properly
        await ticket_service.save_ticket(ticket)
        
        print(f"✓ Ticket created: {ticket_id} ({priority} priority)")
        
        # Return immediately without blocking
        return TicketResponse(
            success=True,
            ticket_id=ticket_id,
            message=f"Ticket {ticket_id} created. Support team will contact you within 24 hours."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"✗ Resolution error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

@app.get("/api/admin/tickets")
async def get_all_tickets(admin_key: str = ""):
    try:
        if admin_key != ADMIN_KEY:
            raise HTTPException(status_code=401, detail="Unauthorized")
        
        tickets = await ticket_service.get_all_tickets(limit=500)
        return {
            "success": True,
            "total": len(tickets),
            "tickets": tickets
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/admin/tickets/priority/high")
async def get_high_priority_tickets(admin_key: str = ""):
    try:
        if admin_key != ADMIN_KEY:
            raise HTTPException(status_code=401, detail="Unauthorized")
        
        tickets = await ticket_service.get_tickets_by_priority("HIGH")
        return {
            "success": True,
            "total": len(tickets),
            "priority": "HIGH",
            "tickets": tickets
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/admin/tickets/{ticket_id}")
async def update_ticket(
    ticket_id: str,
    status: str = None,
    admin_notes: str = None,
    admin_key: str = ""
):
    try:
        if admin_key != ADMIN_KEY:
            raise HTTPException(status_code=401, detail="Unauthorized")
        
        updated = await ticket_service.update_ticket(ticket_id, status, admin_notes)
        
        if not updated:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        return {
            "success": True,
            "message": f"Ticket {ticket_id} updated"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)