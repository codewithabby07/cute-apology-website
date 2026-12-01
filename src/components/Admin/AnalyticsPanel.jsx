import React, { useMemo } from "react";
import { TrendingUp, Download, IndianRupee, CheckCircle2, Clock, Eye, Sparkles, Cake, Share2 } from "lucide-react";

function parsePrice(priceStr) {
  if (!priceStr) return 99;
  const num = parseInt(String(priceStr).replace(/[^0-9]/g, ""), 10);
  return isNaN(num) ? 99 : num;
}

function downloadCsv(filename, rows) {
  const csv = rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? "").replace(/"/g, '""');
          return `"${s}"`;
        })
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

export default function AnalyticsPanel({ orders = [], links = [], darkMode = false, glassCardStyle = {} }) {
  const analytics = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);

    let totalRevenue = 0;
    let monthRevenue = 0;
    let todayOrders = 0;
    let completedCount = 0;
    let pendingCount = 0;
    const templateCounts = {};

    orders.forEach((o) => {
      const c = o.custom_data || {};
      const amt = parsePrice(c.price);
      totalRevenue += amt;

      const created = o.created_at || "";
      if (created.startsWith(todayStr)) todayOrders++;
      if (created.startsWith(monthStr)) monthRevenue += amt;

      if (c.status === "completed") completedCount++;
      else pendingCount++;

      const tplName = c.templateName || o.template_id || "Custom";
      templateCounts[tplName] = (templateCounts[tplName] || 0) + 1;
    });

    const topTemplates = Object.entries(templateCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const openedLinks = links.filter((l) => (l.views_count || 0) > 0 || l.custom_data?.first_opened_at).length;
    const totalViews = links.reduce((sum, l) => sum + (l.views_count || 0), 0);

    return {
      totalRevenue,
      monthRevenue,
      todayOrders,
      completedCount,
      pendingCount,
      topTemplates,
      openedLinks,
      totalViews
    };
  }, [orders, links]);

  const handleExportOrdersCsv = () => {
    const header = ["Order ID", "Date", "Customer Name", "WhatsApp", "Recipient", "Template", "Price", "Status", "Generated Slug"];
    const rows = orders.map((o) => {
      const c = o.custom_data || {};
      return [
        c.orderId || o.slug,
        o.created_at ? new Date(o.created_at).toLocaleString("en-IN") : "",
        o.sender_name || c.customerName || "",
        c.customerWhatsapp || "",
        o.receiver_name || c.receiverName || "",
        c.templateName || o.template_id || "",
        c.price || "₹99",
        c.status || "pending",
        c.generatedSlug || ""
      ];
    });
    downloadCsv(`CodeWithAbby-Orders-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...rows]);
  };

  const handleExportLinksCsv = () => {
    const header = ["Slug", "Template", "Sender", "Receiver", "Status", "Views", "First Opened", "Created At"];
    const rows = links.map((l) => [
      l.slug,
      l.template_id,
      l.sender_name,
      l.receiver_name,
      l.is_active ? "Live" : "Paused",
      l.views_count || 0,
      l.custom_data?.first_opened_at ? new Date(l.custom_data.first_opened_at).toLocaleString("en-IN") : "Not opened",
      l.created_at ? new Date(l.created_at).toLocaleString("en-IN") : ""
    ]);
    downloadCsv(`CodeWithAbby-Links-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...rows]);
  };

  const completionRate = orders.length > 0 ? Math.round((analytics.completedCount / orders.length) * 100) : 0;

  // Upcoming Birthdays & Repeat-Sales Reminders (#7)
  const upcomingBirthdays = useMemo(() => {
    const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const list = [];

    const parseBday = (str) => {
      if (!str) return null;
      const m = String(str).toLowerCase().match(/(\d{1,2})\s+([a-z]{3,})/);
      if (!m) return null;
      const day = parseInt(m[1], 10);
      const mon = months[m[2].slice(0, 3)];
      if (mon === undefined || isNaN(day)) return null;
      let dt = new Date(now.getFullYear(), mon, day);
      if (dt.getTime() < todayStart) {
        dt = new Date(now.getFullYear() + 1, mon, day);
      }
      const daysLeft = Math.round((dt.getTime() - todayStart) / 86400000);
      return { daysLeft, label: `${day} ${m[2].slice(0, 3).toUpperCase()}` };
    };

    const seen = new Set();
    [...links, ...orders].forEach((item) => {
      const bday = parseBday(item.custom_data?.birthdayDate);
      if (!bday) return;
      const rec = (item.receiver_name || "").trim();
      const snd = (item.sender_name || item.custom_data?.customerName || "").trim();
      const key = `${rec.toLowerCase()}-${bday.label}`;
      if (!rec || seen.has(key)) return;
      seen.add(key);
      list.push({
        id: item.id,
        receiver: rec,
        sender: snd || "Friend",
        phone: (item.custom_data?.customerWhatsapp || "").replace(/[^0-9]/g, ""),
        dateLabel: bday.label,
        daysLeft: bday.daysLeft
      });
    });

    return list.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 6);
  }, [links, orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-['Playfair_Display']" style={{ color: darkMode ? "#17243A" : "#111827" }}>
            Business Analytics & Export
          </h2>
          <p className="text-xs" style={{ color: darkMode ? "#64748B" : "#6b7280" }}>
            Live revenue, order conversion, link open rates & 1-click Excel CSV reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportOrdersCsv}
            className="px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export Orders CSV
          </button>
          <button
            type="button"
            onClick={handleExportLinksCsv}
            className="px-3.5 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export Links CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: "Total Revenue", val: `₹${analytics.totalRevenue.toLocaleString("en-IN")}`, sub: `This month: ₹${analytics.monthRevenue.toLocaleString("en-IN")}`, icon: IndianRupee, color: "#059669" },
          { label: "Total Orders", val: orders.length, sub: `Today: ${analytics.todayOrders} new`, icon: TrendingUp, color: "#3987F5" },
          { label: "Completion Rate", val: `${completionRate}%`, sub: `${analytics.completedCount} done • ${analytics.pendingCount} pending`, icon: CheckCircle2, color: "#EA580C" },
          { label: "Link Open Rate", val: `${analytics.openedLinks}/${links.length}`, sub: `${analytics.totalViews} total views`, icon: Eye, color: "#9E1030" }
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{ ...glassCardStyle, borderRadius: "22px" }}
            className="p-4 border transition"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{kpi.label}</span>
              <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
            </div>
            <div className="text-2xl font-extrabold" style={{ color: darkMode ? "#17243A" : "#111827" }}>
              {kpi.val}
            </div>
            <div className="text-[11px] mt-1 text-gray-500">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Top Selling Templates */}
      <div style={{ ...glassCardStyle, borderRadius: "24px" }} className="p-5 border">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5" style={{ color: darkMode ? "#17243A" : "#111827" }}>
          <Sparkles className="w-4 h-4 text-[#d84b5a]" /> Top Selling Templates
        </h3>
        {analytics.topTemplates.length === 0 ? (
          <p className="text-xs text-gray-400">No orders recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {analytics.topTemplates.map(([name, count]) => {
              const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span style={{ color: darkMode ? "#17243A" : "#374151" }}>{name}</span>
                    <span className="text-gray-500">{count} orders ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background: darkMode ? "linear-gradient(90deg, #3987F5, #78B8FF)" : "linear-gradient(90deg, #EA580C, #FB923C)"
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming Birthdays & Repeat-Sales Reminders (#7) */}
      <div style={{ ...glassCardStyle, borderRadius: "24px" }} className="p-5 border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: darkMode ? "#17243A" : "#111827" }}>
            <Cake className="w-4 h-4 text-[#d84b5a]" /> Upcoming Birthdays (Repeat Sales)
          </h3>
          <span className="text-[11px] text-gray-400 font-medium">Auto-sorted by nearest date</span>
        </div>

        {upcomingBirthdays.length === 0 ? (
          <p className="text-xs text-gray-400">No birthday dates recorded on links yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {upcomingBirthdays.map((b) => {
              const msg = encodeURIComponent(
                `Hey ${b.sender}! 🎂 ${b.receiver}'s birthday (${b.dateLabel}) is coming up in ${b.daysLeft} days! ❤️\n\nWant a brand new personalized 2027 surprise website with a special repeat-client discount? Let me know! ✨`
              );
              const waLink = b.phone ? `https://wa.me/${b.phone}?text=${msg}` : `https://api.whatsapp.com/send?text=${msg}`;
              return (
                <div key={b.id} className="p-3 rounded-2xl bg-white/75 border border-gray-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {b.receiver} <span className="text-gray-400 font-normal">({b.dateLabel})</span>
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      Client: {b.sender} • <span className="font-semibold text-[#d84b5a]">{b.daysLeft === 0 ? "Today! 🎉" : `In ${b.daysLeft} days`}</span>
                    </p>
                  </div>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 shrink-0 transition"
                  >
                    <Share2 className="w-3 h-3" /> Offer
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
