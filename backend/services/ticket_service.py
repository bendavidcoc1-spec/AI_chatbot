import json
import aiofiles
from pathlib import Path
from typing import List, Optional
from datetime import datetime


class TicketService:

    def __init__(self, tickets_file: Path):
        self.tickets_file = tickets_file
        self.tickets_file.parent.mkdir(parents=True, exist_ok=True)

    async def save_ticket(self, ticket: dict) -> None:
        try:
            ticket_json = json.dumps(ticket)
            async with aiofiles.open(self.tickets_file, mode="a", encoding="utf-8") as f:
                await f.write(ticket_json + "\n")
            print(f"✓ Ticket saved: {ticket.get('ticket_id')}")
        except Exception as e:
            print(f"ERROR saving ticket: {e}")
            raise

    async def get_all_tickets(self, limit: int = 100) -> List[dict]:
        try:
            tickets = []
            if not self.tickets_file.exists():
                return tickets

            async with aiofiles.open(self.tickets_file, mode="r", encoding="utf-8") as f:
                lines = await f.readlines()
                for line in lines[-limit:]:
                    if line.strip():
                        try:
                            tickets.append(json.loads(line))
                        except json.JSONDecodeError:
                            continue

            return tickets
        except Exception as e:
            print(f"ERROR reading tickets: {e}")
            raise

    async def get_tickets_by_status(self, status: str) -> List[dict]:
        try:
            tickets = []
            if not self.tickets_file.exists():
                return tickets

            async with aiofiles.open(self.tickets_file, mode="r", encoding="utf-8") as f:
                lines = await f.readlines()
                for line in lines:
                    if line.strip():
                        try:
                            ticket = json.loads(line)
                            if ticket.get("status") == status:
                                tickets.append(ticket)
                        except json.JSONDecodeError:
                            continue

            return tickets
        except Exception as e:
            print(f"ERROR reading tickets: {e}")
            raise

    async def get_tickets_by_priority(self, priority: str) -> List[dict]:
        try:
            tickets = []
            if not self.tickets_file.exists():
                return tickets

            async with aiofiles.open(self.tickets_file, mode="r", encoding="utf-8") as f:
                lines = await f.readlines()
                for line in lines:
                    if line.strip():
                        try:
                            ticket = json.loads(line)
                            if ticket.get("priority") == priority:
                                tickets.append(ticket)
                        except json.JSONDecodeError:
                            continue

            return sorted(tickets, key=lambda x: x.get("created_at", ""), reverse=True)
        except Exception as e:
            print(f"ERROR reading tickets: {e}")
            raise

    async def update_ticket(
        self, ticket_id: str, status: Optional[str] = None, admin_notes: Optional[str] = None
    ) -> bool:
        try:
            if not self.tickets_file.exists():
                return False

            tickets = []
            updated = False

            async with aiofiles.open(self.tickets_file, mode="r", encoding="utf-8") as f:
                lines = await f.readlines()
                for line in lines:
                    if line.strip():
                        try:
                            ticket = json.loads(line)
                            if ticket.get("ticket_id") == ticket_id:
                                if status:
                                    ticket["status"] = status
                                if admin_notes:
                                    ticket["admin_notes"] = admin_notes
                                if status == "RESOLVED":
                                    ticket["resolved_at"] = datetime.now().isoformat()
                                updated = True
                            tickets.append(ticket)
                        except json.JSONDecodeError:
                            continue

            if updated:
                async with aiofiles.open(self.tickets_file, mode="w", encoding="utf-8") as f:
                    for ticket in tickets:
                        await f.write(json.dumps(ticket) + "\n")
                print(f"✓ Ticket updated: {ticket_id}")

            return updated
        except Exception as e:
            print(f"ERROR updating ticket: {e}")
            raise