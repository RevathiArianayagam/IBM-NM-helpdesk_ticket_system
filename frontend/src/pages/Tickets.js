import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);

  // form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // Fetch all tickets
  const fetchTickets = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tickets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTickets(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching tickets");
    }
  }, [token]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Create ticket
  const handleCreateTicket = async (e) => {
    e.preventDefault();

    if (!title || !description) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res=await axios.post(
        "http://localhost:5000/api/tickets",
        { title, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Ticket created successfully. Proceed to attach files by clicking OK ✅");
      setTitle("");
      setDescription("");
      // Option 1: Navigate to attachment page for this ticket
    navigate(`/ticket/${res.data._id}/attachment`, {
      state: { ticket: res.data }, // pass ticket data
    });

      fetchTickets();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Ticket creation failed");
    }
  };

  // Close ticket
  const closeTicket = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tickets/${id}`,
        { status: "Closed" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTickets();
    } catch (err) {
      console.error(err);
      alert("Failed to close ticket");
    }
  };

  // Mark ticket as Pending
  const pendingTicket = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tickets/${id}`,
        { status: "Pending" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTickets();
    } catch (err) {
      console.error(err);
      alert("Failed to update ticket to pending");
    }
  };

  // Helper: color based on status
  const statusColor = (status) => {
    if (status === "Closed") return "text-green-600 font-semibold";
    if (status === "Pending") return "text-yellow-600 font-semibold";
    return "text-red-600 font-semibold"; // Open
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Ticket Management</h2>

      {/* CREATE TICKET FORM */}
      <div className="bg-gray-100 p-4 rounded shadow-md max-w-md mb-8">
        <h3 className="text-xl font-semibold mb-3">Create New Ticket</h3>

        <form onSubmit={handleCreateTicket}>
          <label className="block mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full mb-3 p-2 border rounded"
            placeholder="Enter ticket title"
          />

          <label className="block mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mb-4 p-2 border rounded"
            placeholder="Describe the issue"
          ></textarea>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create Ticket
          </button>
        </form>
      </div>

      {/* TICKET LIST */}
      <h3 className="text-xl font-semibold mb-2">All Tickets</h3>

      <table className="min-w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">Title</th>
            <th className="border px-4 py-2">Status</th>
            <th className="border px-4 py-2">Created At</th>
            <th className="border px-4 py-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {tickets.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center py-4">
                No tickets found
              </td>
            </tr>
          )}

          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td className="border px-4 py-2">{ticket.title}</td>

              <td className={`border px-4 py-2 ${statusColor(ticket.status)}`}>
                {ticket.status || "Open"}
              </td>

              <td className="border px-4 py-2">
                {new Date(ticket.createdAt).toLocaleString()}
              </td>

              <td className="border px-4 py-2 space-x-2">
                {ticket.status !== "Closed" && (
                  <>
                    <button
                      onClick={() => pendingTicket(ticket._id)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                    >
                      Pending
                    </button>

                    <button
                      onClick={() => closeTicket(ticket._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Close
                    </button>
                  </>
                )}
                {ticket.status === "Closed" && "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}