import React, { useState, useEffect } from "react";
import { platformApi } from "../../lib/supabase.js";
import {
  Ticket,
  Plus,
  Copy,
  Check,
  Trash2,
  Pause,
  Play,
  Share2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Users
} from "lucide-react";

export default function ReferralCodesPanel({
  darkMode = false,
  glassCardStyle = {},
  primaryGlowBtnStyle = {}
}) {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [expandedCodeId, setExpandedCodeId] = useState(null);

  // Create Form State
  const [codeInput, setCodeInput] = useState("");
  const [discountAmount, setDiscountAmount] = useState("20");
  const [maxUses, setMaxUses] = useState("5");
  const [ownerName, setOwnerName] = useState("");

  const loadCodes = async () => {
    setLoading(true);
    const data = await platformApi.listPromoCodes();
    setCodes(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCodes();
  }, []);

  const handleAutoGenerate = () => {
    const prefix = (ownerName || "ABBY").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "ABBY";
    const rand = Math.floor(100 + Math.random() * 900);
    setCodeInput(`${prefix}${rand}`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    if (!codeInput.trim()) {
      setError("Please enter a referral code name.");
      return;
    }
    setCreating(true);
    try {
      await platformApi.createPromoCode({
        code: codeInput,
        discountAmount: Number(discountAmount) || 20,
        maxUses: Number(maxUses) || 0,
        ownerName: ownerName || "Admin"
      });
      setCodeInput("");
      setOwnerName("");
      await loadCodes();
    } catch (err) {
      setError(err.message || "Failed to create code.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (item) => {
    await platformApi.updateLink(item.id, { is_active: !item.is_active });
    await loadCodes();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete referral code "${item.custom_data?.code}"?`)) return;
    await platformApi.deleteLink(item.id);
    await loadCodes();
  };

  const handleCopy = (codeStr, id) => {
    navigator.clipboard.writeText(codeStr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  const handleShareWhatsApp = (item) => {
    const c = item.custom_data || {};
    const limitTxt = c.maxUses > 0 ? ` (Valid for ${c.maxUses} uses)` : "";
    const msg = encodeURIComponent(
      `Hey ${c.ownerName || "Friend"}! 🎁 Here is your exclusive CodeWithAbby Referral Code:\n\n🎟️ Code: *${c.code}*\n💸 Discount: ₹${c.discountAmount} OFF${limitTxt}\n\nShare it with your friends or use it while ordering on:\nhttps://codewithabby-portfolio.vercel.app/templates ✨❤️`
    );
    window.open(`https://api.whatsapp.com/send?text=${msg}`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div style={glassCardStyle} className="p-5 border">
        <h2
          className="text-lg font-bold font-['Playfair_Display'] flex items-center gap-2"
          style={{ color: darkMode ? "#17243A" : "#111827" }}
        >
          <Ticket className="w-5 h-5 text-[#d84b5a]" /> Referral & Promo Code Manager
        </h2>
        <p className="text-xs mt-0.5" style={{ color: darkMode ? "#64748B" : "#6b7280" }}>
          Create custom referral codes with usage limits, track who used each code & on which template, and pause/delete anytime.
        </p>

        {/* Create New Code Form */}
        <form onSubmit={handleCreate} className="mt-4 pt-4 border-t border-black/5 space-y-3">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Assigned To (Optional)
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Nauman"
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Referral Code *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. NAUMAN20"
                  className="w-full px-3 py-2 text-xs font-mono font-bold uppercase rounded-xl border border-gray-200 bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAutoGenerate}
                  className="px-2.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold shrink-0 cursor-pointer"
                  title="Auto-Generate Code"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Discount (₹) *
              </label>
              <input
                type="number"
                min="1"
                max="500"
                required
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Max Usage Limit (0 = Unlimited)
              </label>
              <input
                type="number"
                min="0"
                required
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            style={primaryGlowBtnStyle}
            className="px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            {creating ? "Creating..." : "Create Referral Code"}
          </button>
        </form>
      </div>

      {/* Existing Codes List */}
      <div className="space-y-3">
        {loading ? (
          <div style={glassCardStyle} className="p-8 text-center border text-xs text-gray-500">
            Loading referral codes...
          </div>
        ) : codes.length === 0 ? (
          <div style={glassCardStyle} className="p-8 text-center border text-xs text-gray-500">
            No referral codes created yet. Create your first code above!
          </div>
        ) : (
          codes.map((item) => {
            const c = item.custom_data || {};
            const codeStr = c.code || item.receiver_name;
            const usages = Array.isArray(c.usages) ? c.usages : [];
            const usedCount = c.usedCount ?? usages.length ?? 0;
            const limit = Number(c.maxUses) || 0;
            const isExhausted = limit > 0 && usedCount >= limit;
            const isExpanded = expandedCodeId === item.id;

            return (
              <div key={item.id} style={glassCardStyle} className="p-4 border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-sm font-extrabold px-3 py-1 rounded-xl bg-rose-50 text-[#9E1030] border border-rose-200">
                      {codeStr}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(codeStr, item.id)}
                      className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-gray-600 cursor-pointer"
                      title="Copy Code"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      ₹{c.discountAmount || 20} OFF
                    </span>
                    <span className="text-xs text-gray-600 font-semibold">
                      For: {c.ownerName || "Admin"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isExhausted
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : item.is_active
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {usedCount} / {limit === 0 ? "∞" : limit} Used {isExhausted ? "(Limit Reached)" : !item.is_active ? "(Paused)" : ""}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(item)}
                      className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Share2 className="w-3 h-3" /> Share
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggle(item)}
                      className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer"
                      title={item.is_active ? "Pause Code" : "Activate Code"}
                    >
                      {item.is_active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedCodeId(isExpanded ? null : item.id)}
                      className="px-2.5 py-1 rounded-full bg-black/5 hover:bg-black/10 text-gray-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Users className="w-3 h-3" /> Usage ({usages.length})
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete Code"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Usage History ("Kisne & Kahan Use Kara") */}
                {isExpanded && (
                  <div className="pt-2 border-t border-black/5">
                    {usages.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">Kisi ne abhi tak yeh code use nahi kiya hai.</p>
                    ) : (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          Usage History (Who & Where Used)
                        </p>
                        {usages.map((u, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-white/80 border border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-bold text-gray-900">{u.customerName || "Customer"}</span>
                              {u.customerPhone && (
                                <span className="ml-2 font-mono text-[11px] text-gray-500">({u.customerPhone})</span>
                              )}
                              <div className="text-[11px] text-gray-500">
                                Template: <strong>{u.templateName || "Website"}</strong> • Order #{u.orderId}
                              </div>
                            </div>
                            <span className="text-[10px] text-gray-400">
                              {u.usedAt ? new Date(u.usedAt).toLocaleString("en-IN") : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
