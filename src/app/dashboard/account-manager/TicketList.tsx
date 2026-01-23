"use client";
import React, { useEffect, useState } from "react";

export default function TicketList() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("creator_jwt");
      const res = await fetch("/api/account-manager/tickets", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to load tickets");
      const data = await res.json();
      setTickets(data.tickets);
    } catch (err: any) {
      setError(err.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTickets(); }, []);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setCreating(true);
    try {
      const token = localStorage.getItem("creator_jwt");
      const res = await fetch("/api/account-manager/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ subject, description })
      });
      if (!res.ok) throw new Error("Failed to create ticket");
      setSubject("");
      setDescription("");
      setShowNew(false);
      fetchTickets();
    } catch (err: any) {
      setError(err.message || "Failed to create ticket");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">Support Tickets</div>
        <button
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
          onClick={() => setShowNew(v => !v)}
        >
          {showNew ? "Cancel" : "New Ticket"}
        </button>
      </div>
      {showNew && (
        <form onSubmit={createTicket} className="mb-4 space-y-2">
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="Subject"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            required
          />
          <textarea
            className="w-full border rounded px-3 py-2"
            placeholder="Describe your issue..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
            disabled={creating || !subject.trim() || !description.trim()}
          >
            Submit Ticket
          </button>
        </form>
      )}
      {loading ? (
        <div>Loading tickets...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : tickets.length === 0 ? (
        <div className="text-gray-400">No tickets yet.</div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket: any) => (
            <div key={ticket._id} className="border rounded p-3 bg-gray-50">
              <div className="font-medium">{ticket.subject}</div>
              <div className="text-gray-600 text-sm mb-1">Status: <span className="font-semibold">{ticket.status}</span></div>
              <div className="text-gray-700 text-sm">{ticket.description}</div>
              <div className="text-xs text-gray-400 mt-1">Created: {new Date(ticket.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}