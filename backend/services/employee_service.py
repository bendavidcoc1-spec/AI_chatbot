from pathlib import Path
from typing import Dict, Optional
import pandas as pd


class EmployeeService:

    def __init__(self, employees_file: Path):
        self.employees_file = employees_file
        self.employees: Dict[str, Dict] = {}
        self._load_employees()

    def _load_employees(self):
        try:
            if not self.employees_file.exists():
                print(f"WARNING: Employees file not found: {self.employees_file}")
                return

            df = pd.read_excel(self.employees_file)

            for _, row in df.iterrows():
                emp_id = str(row.get("employee_id", "")).strip()
                if emp_id:
                    self.employees[emp_id] = {
                        "name": str(row.get("name", "Unknown")),
                        "department": str(row.get("department", "General")),
                        "email": str(row.get("email", "")),
                        "phone": str(row.get("phone", "")),
                    }

            print(f"✓ Loaded {len(self.employees)} employees")
        except Exception as e:
            print(f"ERROR loading employees: {e}")

    def get_employee(self, employee_id: str) -> Optional[Dict]:
        return self.employees.get(employee_id)

    def employee_exists(self, employee_id: str) -> bool:
        return employee_id in self.employees

    def count_employees(self) -> int:
        return len(self.employees)