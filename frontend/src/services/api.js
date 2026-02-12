import axios from "axios";

const API_BASE_URL = "/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Increased timeout to 60 seconds
  headers: {
    "Content-Type": "application/json",
  },
});

// Add response interceptor for debugging
client.interceptors.response.use(
  (response) => {
    console.log("API Response:", response.status, response.data);
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export default {
  login: (employeeId) => {
    console.log("Calling login API");
    return client.post("/login", { employee_id: employeeId });
  },

  submitIssue: (employeeId, issueDescription) => {
    console.log("Calling submitIssue API");
    return client.post("/issue", {
      employee_id: employeeId,
      issue_description: issueDescription,
    });
  },

  checkResolution: (data) => {
    console.log("Calling checkResolution API with data:", data);
    return client.post("/resolution", data);
  },

  getAdminTickets: (adminKey) => {
    console.log("Calling getAdminTickets API");
    return client.get("/admin/tickets", { params: { admin_key: adminKey } });
  },

  getHighPriorityTickets: (adminKey) => {
    console.log("Calling getHighPriorityTickets API");
    return client.get("/admin/tickets/priority/high", {
      params: { admin_key: adminKey },
    });
  },

  updateTicket: (ticketId, status, adminNotes, adminKey) => {
    console.log("Calling updateTicket API");
    return client.put(`/admin/tickets/${ticketId}`, null, {
      params: {
        status: status || "",
        admin_notes: adminNotes || "",
        admin_key: adminKey,
      },
    });
  },
};