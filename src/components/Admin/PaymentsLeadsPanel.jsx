import React, { useState, useMemo } from "react";
import { platformApi } from "../../lib/supabase.js";
import { computeLeadPriority, buildFollowUpMessage } from "../../lib/leadIntelligence.js";
import {
  CreditCard,
  Users,
  Download,
  Search,
  Image as ImageIcon,
  Phone,
  CheckCircle2,
  X,
  ExternalLink
} from "lucide-react";

function exportCsvFile(filename, rows) {
  const csv = rows
    .map((r) =>
      r
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PaymentsLeadsPanel({
  orders = [],
  darkMode = false,
  glassCardStyle = {},
  onMarkCompleted
}) {
  const [subTab, setSubTab] = useState("screenshots"); // "screenshots" | "leads" | "broadcast"
  const [search, setSearch] = useState("");
  const [screenshotModal, setScreenshotModal] = useState(null); // { title, imageUrl, loading, meta }
  const [broadcastFilter, setBroadcastFilter] = useState("buyers"); // "buyers" | "all"
  const [broadcastOccasion, setBroadcastOccasion] = useState("valentine"); // "valentine" | "friendship" | "anniversary" | "birthday"

  const paymentSubmissions = useMemo(() => {
    const q = search.toLowerCase().trim();
    return orders
      .filter((o) => {
        const c = o.custom_data || {};
        return Boolean(c.is_payment_verification || o.slug?.startsWith("pay-ord-") || c.utrNumber || c.paymentScreenshot);
      })
      .filter((o) => {
        if (!q) return true;
        const c = o.custom_data || {};
        return (
          (o.sender_name || "").toLowerCase().includes(q) ||
          (o.receiver_name || "").toLowerCase().includes(q) ||
          (c.orderId || o.slug || "").toLowerCase().includes(q) ||
          (c.customerPhone || "").toLowerCase().includes(q) ||
          (c.utrNumber || "").toLowerCase().includes(q)
        );
      });
  }, [orders, search]);

  const consolidatedLeads = useMemo(() => {
    const q = search.toLowerCase().trim();
    const rows = orders.map((o) => {
      const c = o.custom_data || {};
      const priority = computeLeadPriority(o);
      return {
        order: o,
        id: o.id,
        orderId: c.orderId || (o.slug || "").replace(/^(order-|pay-)/, "").toUpperCase(),
        name: o.sender_name || c.customerName || "Customer",
        receiver: o.receiver_name || c.receiverName || "Recipient",
        template: c.templateName || o.template_id || "Custom",
        amount: c.amountPaid || c.price || "₹99",
        utr: c.utrNumber || "",
        status: c.status === "completed" ? "Completed" : priority.label,
        date: o.created_at ? new Date(o.created_at).toLocaleString("en-IN") : "",
        priority,
        contact: priority.contact
      };
    });

    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.receiver.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.contact.phone.toLowerCase().includes(q) ||
        r.contact.email.toLowerCase().includes(q) ||
        r.contact.instagram.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const handleViewScreenshot = async (ord) => {
    const c = ord.custom_data || {};
    const orderId = c.orderId || ord.slug;
    setScreenshotModal({
      title: `Payment Screenshot • #${orderId}`,
      imageUrl: c.paymentScreenshot || "",
      loading: !c.paymentScreenshot,
      meta: {
        name: ord.sender_name || c.customerName || "Customer",
        phone: c.customerPhone || "",
        email: c.customerEmail || "",
        amount: c.amountPaid || c.price || "₹99",
        utr: c.utrNumber || "Not provided"
      }
    });

    if (!c.paymentScreenshot && ord.id) {
      const full = await platformApi.getRecordById(ord.id);
      const img = full?.custom_data?.paymentScreenshot || "";
      setScreenshotModal((prev) =>
        prev ? { ...prev, imageUrl: img, loading: false } : null
      );
    }
  };

  const handleExportExcelCsv = () => {
    const header = [
      "Order ID",
      "Date",
      "Customer Name",
      "WhatsApp / Phone",
      "Email",
      "Instagram",
      "Recipient Name",
      "Template",
      "Amount",
      "UTR Number",
      "Lead Status"
    ];
    const rows = consolidatedLeads.map((r) => [
      r.orderId,
      r.date,
      r.name,
      r.contact.phone || "",
      r.contact.email || "",
      r.contact.instagram ? `@${r.contact.instagram}` : "",
      r.receiver,
      r.template,
      r.amount,
      r.utr,
      r.status
    ]);
    exportCsvFile(`CodeWithAbby-Customers-Leads-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows
    ]);
  };

  return (
    <div className="space-y-5">
      {/* Header + Export */}
      <div
        style={glassCardStyle}
        className="p-4 sm:p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
      >
        <div>
          <h2
            className="text-lg font-bold font-['Playfair_Display'] flex items-center gap-2"
            style={{ color: darkMode ? "#17243A" : "#111827" }}
          >
            <CreditCard className="w-5 h-5 text-[#d84b5a]" /> Payments & Customer Leads CRM
          </h2>
          <p className="text-xs mt-0.5" style={{ color: darkMode ? "#64748B" : "#6b7280" }}>
            UPI payment screenshots, saved customer numbers/emails, aur 1-click Excel export for future follow-ups.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportExcelCsv}
          className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs"
        >
          <Download className="w-3.5 h-3.5" /> Download Excel (CSV)
        </button>
      </div>

      {/* Sub-Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white/80 p-1 rounded-2xl border border-gray-200">
          <button
            type="button"
            onClick={() => setSubTab("screenshots")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              subTab === "screenshots"
                ? "bg-gray-900 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> UPI Screenshots ({paymentSubmissions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("leads")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              subTab === "leads"
                ? "bg-gray-900 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> All Customer Details ({consolidatedLeads.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("broadcast")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              subTab === "broadcast"
                ? "bg-gray-900 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            📣 Festival Broadcast
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, order..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full border border-gray-200 bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Sub-tab 1: UPI Payment Screenshots */}
      {subTab === "screenshots" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {paymentSubmissions.length === 0 ? (
            <div style={glassCardStyle} className="col-span-full p-8 text-center border text-xs text-gray-500">
              Abhi tak koi UPI payment screenshot submit nahi hua hai. Jab bhi customer payment screenshot upload karega, woh yahan dikhega!
            </div>
          ) : (
            paymentSubmissions.map((ord) => {
              const c = ord.custom_data || {};
              const orderId = c.orderId || ord.slug;
              const isCompleted = c.status === "completed";
              const priority = computeLeadPriority(ord);
              const contact = priority.contact;
              return (
                <div key={ord.id} style={glassCardStyle} className="p-4 border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-gray-900 bg-black/5 px-2 py-0.5 rounded">
                        #{orderId}
                      </span>
                      <span className="ml-2 text-xs font-extrabold text-emerald-700">
                        {c.amountPaid || c.price || "₹99"}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isCompleted ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isCompleted ? "Verified ✓" : "Verify Payment"}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-gray-700">
                    <p>
                      <strong>From:</strong> {ord.sender_name || c.customerName || "Customer"} ➔{" "}
                      <strong>For:</strong> {ord.receiver_name || "Recipient"}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Phone: <strong>{contact.phone || "—"}</strong> • Email: {contact.email || "—"}
                    </p>
                    {c.utrNumber && (
                      <p className="text-[11px] font-mono text-gray-500">UTR: {c.utrNumber}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleViewScreenshot(ord)}
                      className="px-3 py-1.5 rounded-full bg-[#9E1030] hover:bg-[#7F0B25] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                    >
                      <ImageIcon className="w-3.5 h-3.5" /> View Screenshot
                    </button>

                    {contact.waDigits && (
                      <a
                        href={`https://wa.me/${contact.waDigits}?text=${encodeURIComponent(
                          buildFollowUpMessage(ord, "nudge")
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 transition"
                      >
                        <Phone className="w-3 h-3" /> WhatsApp
                      </a>
                    )}

                    {!isCompleted && onMarkCompleted && (
                      <button
                        type="button"
                        onClick={() => onMarkCompleted(ord, "completed")}
                        className="px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Mark Verified
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sub-tab 2: Consolidated Customer Leads Table */}
      {subTab === "leads" && (
        <div style={glassCardStyle} className="border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Order / Template</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Follow Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {consolidatedLeads.map((r) => (
                  <tr key={r.id} className="hover:bg-black/[0.02]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-900">{r.name}</div>
                      <div className="text-[10px] text-gray-400">For: {r.receiver}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-gray-800">{r.contact.phone || "No phone"}</div>
                      {r.contact.email && <div className="text-[10px] text-gray-500">{r.contact.email}</div>}
                      {r.contact.instagram && <div className="text-[10px] text-pink-600">@{r.contact.instagram}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-800">{r.template}</div>
                      <div className="text-[10px] text-gray-400">#{r.orderId} • {r.amount}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/5 text-gray-700">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {r.contact.waDigits && (
                          <a
                            href={`https://wa.me/${r.contact.waDigits}?text=${encodeURIComponent(
                              buildFollowUpMessage(r.order, "nudge")
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" /> Follow Up
                          </a>
                        )}
                        {r.contact.email && (
                          <a
                            href={`mailto:${r.contact.email}?subject=${encodeURIComponent(`Your CodeWithAbby Order #${r.orderId}`)}`}
                            className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold"
                          >
                            Email
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Festival & Occasion Broadcast List */}
      {subTab === "broadcast" && (() => {
        const occasionPresets = {
          valentine: {
            label: "❤️ Valentine's Day",
            build: (name) => `Hey ${name}! ❤️ Valentine's Day is around the corner! Surprise your special someone with a custom romantic website + Heart QR Card (VIP Repeat Offer: ₹79 only!). Reply YES to book yours! ✨`
          },
          friendship: {
            label: "🤝 Friendship Day",
            build: (name) => `Hey ${name}! 🤝 Friendship Day is coming! Gift your best friend a personalized memory website with photos & music! Reply YES for a special repeat-buyer discount! 🎉`
          },
          anniversary: {
            label: "💍 Anniversary",
            build: (name) => `Hey ${name}! 💍 Celebrating an anniversary soon? Turn your favorite photos & love letter into a custom surprise website! Let me know if you want one! ❤️✨`
          },
          birthday: {
            label: "🎂 Birthday Repeat",
            build: (name) => `Hey ${name}! 🎂 Have an upcoming birthday to celebrate? Order a brand-new interactive birthday website with Midnight 12 AM countdown & QR Card! Reply here anytime! 🚀`
          }
        };

        const targets = consolidatedLeads.filter((r) => {
          if (!r.contact.waDigits) return false;
          if (broadcastFilter === "buyers") {
            return r.status === "Completed" || r.status === "PAID / UTR";
          }
          return true;
        });

        return (
          <div style={glassCardStyle} className="p-4 sm:p-5 border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {Object.entries(occasionPresets).map(([key, obj]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBroadcastOccasion(key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      broadcastOccasion === key
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {obj.label}
                  </button>
                ))}
              </div>

              <select
                value={broadcastFilter}
                onChange={(e) => setBroadcastFilter(e.target.value)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-200 bg-white cursor-pointer"
              >
                <option value="buyers">Past / Active Buyers Only</option>
                <option value="all">All Leads with WhatsApp</option>
              </select>
            </div>

            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                Message Preview
              </span>
              {occasionPresets[broadcastOccasion].build("Rahul")}
            </div>

            {targets.length === 0 ? (
              <p className="text-xs text-gray-400">No contacts with WhatsApp number match this filter.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {targets.map((t) => (
                  <div key={t.id} className="p-3 rounded-2xl bg-white border border-gray-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{t.name}</p>
                      <p className="text-[11px] font-mono text-gray-500 truncate">{t.contact.phone} • {t.status}</p>
                    </div>
                    <a
                      href={`https://wa.me/${t.contact.waDigits}?text=${encodeURIComponent(
                        occasionPresets[broadcastOccasion].build(t.name)
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 transition"
                    >
                      <Phone className="w-3 h-3" /> Send
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Payment Screenshot Lightbox Modal */}
      {screenshotModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <h3 className="text-sm font-bold text-gray-900">{screenshotModal.title}</h3>
              <button
                type="button"
                onClick={() => setScreenshotModal(null)}
                className="p-1.5 rounded-full bg-gray-100 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs bg-gray-50 p-3 rounded-2xl space-y-1 text-gray-700">
              <p><strong>Customer:</strong> {screenshotModal.meta.name} ({screenshotModal.meta.phone || "No phone"})</p>
              <p><strong>Amount:</strong> {screenshotModal.meta.amount} • <strong>UTR:</strong> {screenshotModal.meta.utr}</p>
            </div>

            <div className="rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 min-h-[240px] flex items-center justify-center p-2">
              {screenshotModal.loading ? (
                <span className="text-xs text-gray-500">Loading payment screenshot...</span>
              ) : screenshotModal.imageUrl ? (
                <img
                  src={screenshotModal.imageUrl}
                  alt="UPI Payment Screenshot"
                  className="max-h-[420px] w-auto rounded-xl object-contain"
                />
              ) : (
                <span className="text-xs text-gray-400">No screenshot uploaded for this order.</span>
              )}
            </div>

            {screenshotModal.imageUrl && (
              <a
                href={screenshotModal.imageUrl}
                download={`${screenshotModal.title.replace(/[^a-zA-Z0-9]/g, "_")}.png`}
                className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download Screenshot
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
