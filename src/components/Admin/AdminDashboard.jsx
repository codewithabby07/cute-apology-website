import React, { useState, useEffect, useMemo, useRef } from "react";
import { platformApi } from "../../lib/supabase.js";
import { getAllTemplates, getTemplate } from "../../registry/index.js";
import { codeWithAbbyLogo } from "../../logoData.js";
import { templateThumbnails } from "../../templateThumbnails.js";
import QrCardModal from "./QrCardModal.jsx";
import {
  Link as LinkIcon,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Power,
  Layers,
  Eye,
  LogOut,
  Sparkles,
  Heart,
  Globe,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  QrCode,
  Share2,
  Upload,
  Image as ImageIcon,
  X,
  Inbox,
  Download,
  ZoomIn,
  Phone,
  Clock,
  MessageSquare,
  FileText,
  Bell,
  BellRing,
  Smartphone,
  Volume2,
  VolumeX,
  Mic,
  Music,
  ChevronUp,
  Play,
  Pause,
  Globe2
} from "lucide-react";

/**
 * Client-side high performance image compressor & Base64 encoder
 * Keeps images lightweight (~50KB) while maintaining crisp resolution.
 */
function resizeImageToBase64(file, maxWidth = 800, maxHeight = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new window.Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("Failed to load image file."));
      img.src = readerEvent.target.result;
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function ImageUploadField({ label, value, onChange, required }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const base64 = await resizeImageToBase64(file);
      onChange(base64);
    } catch (err) {
      console.error("Error processing image:", err);
      alert("Could not process image. Please try another file.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 font-medium cursor-pointer"
          >
            <X className="w-3 h-3" /> Remove Photo
          </button>
        )}
      </div>

      {value ? (
        <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">Photo Attached & Ready ✨</p>
            <p className="text-[11px] text-gray-500">Auto-compressed for fast website loading</p>
            <button
              type="button"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="mt-1 text-xs text-[#d84b5a] hover:underline font-semibold cursor-pointer block"
            >
              Replace Photo
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          className="cursor-pointer border-2 border-dashed border-gray-300 hover:border-[#EE95BB] hover:bg-[#fff9f9] rounded-2xl p-4 text-center transition group"
        >
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gray-100 group-hover:bg-red-50 text-gray-400 group-hover:text-[#d84b5a] flex items-center justify-center transition">
            {isProcessing ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-[#d84b5a] rounded-full animate-spin"></span>
            ) : (
              <Upload className="w-5 h-5" />
            )}
          </div>
          <p className="text-xs font-semibold text-gray-700">
            {isProcessing ? "Optimizing photo..." : "Click or drag photo here to upload"}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WebP (Auto-optimized for website)</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

/**
 * Audio / Voice Note Upload Field (Option 1)
 */
function AudioUploadField({ label, value, onChange, required = false }) {
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result);
      setIsProcessing(false);
    };
    reader.onerror = () => {
      alert("Could not read audio file.");
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700 flex items-center gap-1.5">
          <Mic className="w-3.5 h-3.5 text-[#d84b5a]" />
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 font-medium cursor-pointer"
          >
            <X className="w-3 h-3" /> Remove Audio
          </button>
        )}
      </div>

      {value ? (
        <div className="p-3 bg-white rounded-2xl border border-pink-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-[#d84b5a]" /> Voice Note / Audio Attached
            </span>
            <button
              type="button"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="text-xs text-[#d84b5a] hover:underline font-semibold cursor-pointer"
            >
              Replace
            </button>
          </div>
          <audio controls src={value} className="w-full h-8" />
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          className="cursor-pointer border-2 border-dashed border-gray-300 hover:border-[#EE95BB] hover:bg-[#fff9f9] rounded-2xl p-4 text-center transition group"
        >
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gray-100 group-hover:bg-red-50 text-gray-400 group-hover:text-[#d84b5a] flex items-center justify-center transition">
            {isProcessing ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-[#d84b5a] rounded-full animate-spin"></span>
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </div>
          <p className="text-xs font-semibold text-gray-700">
            {isProcessing ? "Uploading audio..." : "Upload Voice Note or Custom Song (MP3 / WAV / M4A)"}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">Plays when the client opens their personalized letter</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

export default function AdminDashboard({ session, onLogout }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("links"); // "links" | "create" | "templates"

  // Templates
  const templates = useMemo(() => getAllTemplates(), []);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  // Single selected template for tab view (shows "all" or ONE template's links at a time)
  const [currentViewTemplate, setCurrentViewTemplate] = useState("all");
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setTemplateDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Creation Form State
  const [selectedTemplate, setSelectedTemplate] = useState("birthday-wish");
  const [customSlug, setCustomSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createdLinkResult, setCreatedLinkResult] = useState(null);
  const [copiedSlug, setCopiedSlug] = useState("");

  // Dynamic template fields for create form
  const [dynamicFormData, setDynamicFormData] = useState({});

  const activeTemplateObj = useMemo(() => {
    return getTemplate(selectedTemplate);
  }, [selectedTemplate]);

  useEffect(() => {
    if (activeTemplateObj && activeTemplateObj.defaultData) {
      setDynamicFormData({ ...activeTemplateObj.defaultData });
    } else {
      setDynamicFormData({ senderName: "", receiverName: "" });
    }
  }, [selectedTemplate, activeTemplateObj]);

  const handleDynamicFieldChange = (key, val) => {
    setDynamicFormData((prev) => ({ ...prev, [key]: val }));
  };

  // QR Code Modal State
  const [qrModalLink, setQrModalLink] = useState(null);

  // Edit Modal State
  const [editingLink, setEditingLink] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deletingLink, setDeletingLink] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Client Orders State
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [selectedPhotoModal, setSelectedPhotoModal] = useState(null);
  const [expandedOrderIds, setExpandedOrderIds] = useState(new Set());
  const [expandedLetterIds, setExpandedLetterIds] = useState(new Set());

  // Custom Domain / URL Prefix Option (Option 6: Editable domain prefix without buying domains)
  const [customDomainPrefix, setCustomDomainPrefix] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("abby_custom_domain_prefix") || "";
    }
    return "";
  });

  const toggleOrderExpand = (id) => {
    setExpandedOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleLetterExpand = (id) => {
    setExpandedLetterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // PWA Install Prompt State
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
    if (window.navigator && window.navigator.standalone) return true;
    return localStorage.getItem("abby_admin_app_installed") === "true";
  });
  const [showInstallGuideModal, setShowInstallGuideModal] = useState(false);

  // Audio & Notification State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );
  const [latestNewOrderAlert, setLatestNewOrderAlert] = useState(null);
  const knownOrderIdsRef = useRef(new Set());
  const initialLoadDoneRef = useRef(false);

  // Play pleasant notification bell chime using Web Audio API
  const playOrderChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const pitches = [698.46, 880.00, 1046.50, 1318.51];
      pitches.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0, now + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.3, now + i * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.6);
      });
    } catch (e) {
      console.log("AudioContext chime notice:", e);
    }
  };

  // Request browser notification permission
  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      alert("Browser notifications are not supported on this browser.");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === "granted") {
        playOrderChime();
        if (navigator.serviceWorker?.controller) {
          navigator.serviceWorker.ready.then((reg) => {
            reg.showNotification("🔔 Order Notifications Active!", {
              body: "CodeWithAbby Admin will now alert you instantly whenever a client orders!",
              icon: "/icon-192.png",
              badge: "/icon-192.png"
            });
          });
        } else {
          new Notification("🔔 Order Notifications Active!", {
            body: "CodeWithAbby Admin will now alert you instantly whenever a client orders!",
            icon: "/icon-192.png"
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Listen to PWA install prompt & appinstalled event
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("abby_admin_app_installed", "true");
      }
      setDeferredInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    if (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      (window.navigator && window.navigator.standalone)
    ) {
      setIsAppInstalled(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("abby_admin_app_installed", "true");
      }
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsAppInstalled(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("abby_admin_app_installed", "true");
        }
        setDeferredInstallPrompt(null);
      }
    } else {
      setShowInstallGuideModal(true);
    }
  };

  const handleDismissInstallModal = () => {
    setShowInstallGuideModal(false);
    setIsAppInstalled(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("abby_admin_app_installed", "true");
    }
  };

  // Load links and client orders from Supabase
  const refreshLinks = async () => {
    try {
      setLoading(true);
      const data = await platformApi.listAllLinks();
      setLinks(data || []);
      setLoading(false);
    } catch (err) {
      console.error("Error loading links:", err);
      setLoading(false);
    }
  };

  const refreshOrders = async (silent = false) => {
    try {
      if (!silent) setOrdersLoading(true);
      const data = await platformApi.listAllOrders();
      const currentList = data || [];

      // Check if new orders arrived after initial load
      if (initialLoadDoneRef.current) {
        const brandNew = currentList.filter((o) => !knownOrderIdsRef.current.has(o.id));
        if (brandNew.length > 0) {
          const topOrder = brandNew[0];
          const custom = topOrder.custom_data || {};
          const cName = custom.customerName || "Client";
          const tName = custom.templateName || "Personalized Website";
          const rName = custom.receiverName || "Special Someone";
          const ordId = custom.orderId || topOrder.slug.replace("order-", "").toUpperCase();

          if (soundEnabled) {
            playOrderChime();
          }

          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            try {
              if (navigator.serviceWorker?.controller) {
                navigator.serviceWorker.ready.then((reg) => {
                  reg.showNotification(`🔔 Naya Order Aaya! #${ordId}`, {
                    body: `${cName} ne ${tName} order kiya for ${rName}!`,
                    icon: "/icon-192.png",
                    badge: "/icon-192.png",
                    vibrate: [200, 100, 200, 100, 200],
                    tag: topOrder.id
                  });
                });
              } else {
                new Notification(`🔔 Naya Order Aaya! #${ordId}`, {
                  body: `${cName} ne ${tName} order kiya for ${rName}!`,
                  icon: "/icon-192.png"
                });
              }
            } catch (err) {
              console.error(err);
            }
          }

          setLatestNewOrderAlert({
            orderId: ordId,
            clientName: cName,
            tplName: tName,
            receiverName: rName
          });
        }
      }

      currentList.forEach((o) => knownOrderIdsRef.current.add(o.id));
      initialLoadDoneRef.current = true;
      setOrders(currentList);
      if (!silent) setOrdersLoading(false);
    } catch (err) {
      console.error("Error loading orders:", err);
      if (!silent) setOrdersLoading(false);
    }
  };

  useEffect(() => {
    refreshLinks();
    refreshOrders(false);

    // Auto-poll orders every 5 seconds for instant notification
    const interval = setInterval(() => {
      refreshOrders(true);
    }, 5000);

    return () => clearInterval(interval);
  }, [soundEnabled]);

  const handleGenerateFromOrder = (order) => {
    const custom = order.custom_data || {};
    const tplId = order.template_id || custom.templateId || "birthday-wish";
    const customization = custom.customization || {};
    const photos = custom.photos || [];

    const mappedPhotos = {};
    for (let i = 0; i < 14; i++) {
      const key = `photo${i + 1}`;
      mappedPhotos[key] = (photos[i] && photos[i].dataUrl) ? photos[i].dataUrl : (customization[key] || "");
    }

    setSelectedTemplate(tplId);
    setDynamicFormData({
      ...customization,
      ...mappedPhotos,
      receiverName: order.receiver_name || customization.receiverName || "",
      senderName: order.sender_name || customization.senderName || "",
      photo: (photos.length > 0 && photos[0].dataUrl) ? photos[0].dataUrl : (customization.photo || ""),
      photo2: (photos.length > 1 && photos[1].dataUrl) ? photos[1].dataUrl : (customization.photo2 || ""),
      photo3: (photos.length > 2 && photos[2].dataUrl) ? photos[2].dataUrl : (customization.photo3 || "")
    });

    const cleanRec = (order.receiver_name || "surprise").toLowerCase().replace(/[^a-z0-9]/g, "");
    setCustomSlug(`${cleanRec}-${Date.now().toString().slice(-4)}`);

    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleOrderStatus = async (order, newStatus) => {
    try {
      await platformApi.updateOrderStatus(order.id, newStatus);
      await refreshOrders();
    } catch (e) {
      console.error("Error updating order status:", e);
    }
  };

  const handleDeleteOrder = async (order) => {
    const orderId = order.custom_data?.orderId || order.slug;
    if (!confirm(`Are you sure you want to delete order #${orderId}?`)) return;
    try {
      await platformApi.deleteLink(order.id);
      await refreshOrders();
    } catch (e) {
      console.error("Error deleting order:", e);
    }
  };

  // Top Metrics (Simple & Clean: Total Templates, Orders, Total Links, Active, Views)
  const metrics = useMemo(() => {
    const totalTemplates = templates.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.custom_data?.status === "pending" || !o.custom_data?.status
    ).length;
    const totalLinks = links.length;
    const activeLinks = links.filter((l) => l.is_active).length;
    const inactiveLinks = totalLinks - activeLinks;
    const totalViews = links.reduce((acc, curr) => acc + (curr.views_count || 0), 0);
    return {
      totalTemplates,
      totalOrders,
      pendingOrders,
      totalLinks,
      activeLinks,
      inactiveLinks,
      totalViews
    };
  }, [templates, links, orders]);

  // Filtered client orders
  const filteredOrders = useMemo(() => {
    const q = orderSearchQuery.toLowerCase().trim();
    return orders.filter((ord) => {
      const custom = ord.custom_data || {};
      const status = custom.status || "pending";
      const matchStatus =
        orderStatusFilter === "all" || status === orderStatusFilter;
      if (!matchStatus) return false;

      const orderId = (custom.orderId || ord.slug || "").toLowerCase();
      const customer = (ord.sender_name || custom.customerName || "").toLowerCase();
      const receiver = (ord.receiver_name || custom.receiverName || "").toLowerCase();
      const tplName = (custom.templateName || ord.template_id || "").toLowerCase();

      return (
        !q ||
        orderId.includes(q) ||
        customer.includes(q) ||
        receiver.includes(q) ||
        tplName.includes(q)
      );
    });
  }, [orders, orderStatusFilter, orderSearchQuery]);

  // Filter links for ONLY the currently selected template tab
  const currentTemplateLinks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return links.filter((item) => {
      // Must match the currently selected template tab or "all"
      const matchTemplate = currentViewTemplate === "all" || item.template_id === currentViewTemplate;
      if (!matchTemplate) return false;

      const matchSearch =
        !q ||
        item.slug.toLowerCase().includes(q) ||
        (item.sender_name && item.sender_name.toLowerCase().includes(q)) ||
        (item.receiver_name && item.receiver_name.toLowerCase().includes(q));

      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.is_active) ||
        (statusFilter === "inactive" && !item.is_active);

      return matchSearch && matchStatus;
    });
  }, [links, currentViewTemplate, searchQuery, statusFilter]);

  // Helper to construct short clean link URL
  const getShareableUrl = (linkItem) => {
    if (!linkItem) return "";
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://blissful-fermi-sigma.vercel.app";
    return `${origin}/p/${linkItem.slug}`;
  };

  const handleCopy = (linkItem) => {
    const url = getShareableUrl(linkItem);
    navigator.clipboard.writeText(url);
    setCopiedSlug(linkItem.slug);
    setTimeout(() => setCopiedSlug(""), 2000);
  };

  const handleWhatsAppShare = (linkItem) => {
    const url = getShareableUrl(linkItem);
    const receiver = linkItem.receiver_name || "Special Someone";
    const text = encodeURIComponent(
      `Hey ${receiver}! Someone made a special personalized surprise website for you ❤️✨\n\nTap here to open your surprise:\n${url}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  // Handle Create Link
  const handleCreateLink = async (e) => {
    e.preventDefault();
    setCreateError("");

    const sender =
      dynamicFormData.senderName ||
      dynamicFormData.directorName ||
      "Sender";
    const receiver =
      dynamicFormData.receiverName ||
      dynamicFormData.starName ||
      dynamicFormData.birthdayPersonName ||
      "Recipient";

    if (!receiver.trim()) {
      setCreateError("Please enter recipient name.");
      return;
    }

    setCreating(true);
    try {
      const slugToUse = customSlug.trim() || undefined;
      const result = await platformApi.createPersonalizedLink({
        customSlug: slugToUse,
        senderName: sender.trim(),
        receiverName: receiver.trim(),
        templateId: selectedTemplate,
        customData: dynamicFormData
      });

      setCreatedLinkResult(result);
      setCustomSlug("");
      await refreshLinks();
    } catch (err) {
      console.error("Failed to generate link:", err);
      setCreateError(err.message || "Could not generate link. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // Handle Edit Link
  const handleOpenEdit = (link) => {
    setEditingLink(link);
    setEditFormData({
      sender_name: link.sender_name || "",
      receiver_name: link.receiver_name || "",
      ...(link.custom_data || {})
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingLink) return;

    setSavingEdit(true);
    try {
      await platformApi.updateLink(editingLink.id, {
        sender_name: editFormData.sender_name || editFormData.senderName || "Sender",
        receiver_name: editFormData.receiver_name || editFormData.receiverName || "Receiver",
        custom_data: editFormData
      });

      setEditingLink(null);
      await refreshLinks();
    } catch (err) {
      console.error("Error updating link:", err);
      alert("Failed to update link. Try again.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Handle Toggle Active Status
  const handleToggleActive = async (link) => {
    try {
      await platformApi.updateLink(link.id, {
        is_active: !link.is_active
      });
      await refreshLinks();
    } catch (err) {
      console.error("Error toggling link status:", err);
    }
  };

  // Handle Delete Link
  const handleDeleteConfirm = async () => {
    if (!deletingLink) return;
    setDeleting(true);
    try {
      await platformApi.deleteLink(deletingLink.id);
      setDeletingLink(null);
      await refreshLinks();
    } catch (err) {
      console.error("Error deleting link:", err);
      alert("Failed to delete link.");
    } finally {
      setDeleting(false);
    }
  };

  const selectedViewTemplateObj =
    currentViewTemplate === "all"
      ? { name: "All Templates", id: "all", thumbnailUrl: "/logo.webp" }
      : getTemplate(currentViewTemplate);

  return (
    <div className="min-h-screen bg-[#faf6f6] text-gray-800 font-sans pb-16">
      {/* Top Navbar */}
      <header className="bg-white/90 backdrop-blur-md border-b border-[#f1dede] sticky top-0 z-40 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={codeWithAbbyLogo}
            alt="CodeWithAbby Logo"
            className="w-10 h-10 rounded-full object-cover shadow-sm border border-orange-200"
          />
          <div>
            <h1 className="text-base font-bold text-gray-900 leading-tight">
              CodeWithAbby Admin Panel
            </h1>
            <p className="text-xs text-gray-500">Personalized Links & Template Hub</p>
          </div>
        </div>

        {/* User / PWA / Sound & Notifications */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Download / Install App Button - Hidden once app is downloaded/installed */}
          {!isAppInstalled && (
            <button
              type="button"
              onClick={handleInstallAppClick}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs bg-gradient-to-r from-[#d84b5a] to-[#c43343] text-white hover:opacity-95"
              title="Download & Install CodeWithAbby Admin as an App on your Phone or PC"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Download App</span>
            </button>
          )}

          {/* Browser Notifications Toggle */}
          <button
            type="button"
            onClick={requestNotificationPermission}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
              notifPermission === "granted"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
            }`}
            title={notifPermission === "granted" ? "Order Notifications Active" : "Click to Enable Browser Notifications"}
          >
            {notifPermission === "granted" ? (
              <>
                <Bell className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Alerts Active</span>
              </>
            ) : (
              <>
                <BellRing className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
                <span>Enable Alerts</span>
              </>
            )}
          </button>

          {/* Sound Alert Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playOrderChime();
            }}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              soundEnabled
                ? "bg-pink-50 text-[#d84b5a] border-pink-200 hover:bg-pink-100"
                : "bg-gray-100 text-gray-400 border-gray-200 hover:bg-gray-200"
            }`}
            title={soundEnabled ? "Order Sound Active (Click to Mute)" : "Order Sound Muted (Click to Unmute)"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* ============================================================================== */}
        {/* APPLE iPHONE DYNAMIC ISLAND / LOCKSCREEN STYLE NOTIFICATION BANNER             */}
        {/* ============================================================================== */}
        {latestNewOrderAlert && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-lg transition-all duration-300 drop-shadow-2xl">
            <div
              style={{ backgroundColor: "rgba(24, 24, 27, 0.97)" }}
              className="backdrop-blur-2xl text-white p-3.5 sm:p-4 rounded-[26px] shadow-2xl border border-white/20 flex items-center justify-between gap-3 font-sans ring-1 ring-black/80"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* iOS App Icon Container */}
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#d84b5a] to-[#ff6b7b] p-0.5 shadow-md flex items-center justify-center">
                    <img
                      src={codeWithAbbyLogo}
                      alt="CodeWithAbby"
                      className="w-full h-full rounded-[14px] object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#1c1c1e] flex items-center justify-center text-[9px] font-bold">
                    ✓
                  </span>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                      <span>CodeWithAbby</span>
                      <span>•</span>
                      <span className="text-white/40 lowercase font-normal">now</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-pink-300 font-semibold">
                      #{latestNewOrderAlert.orderId}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white truncate leading-snug">
                    🎉 New Order from {latestNewOrderAlert.clientName}
                  </h4>
                  <p className="text-xs text-white/80 truncate">
                    Template: <span className="text-pink-300 font-medium">{latestNewOrderAlert.tplName}</span>
                    {latestNewOrderAlert.receiverName ? ` for ${latestNewOrderAlert.receiverName}` : ""}
                  </p>
                </div>
              </div>

              {/* iOS Action Pill */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("orders");
                    setLatestNewOrderAlert(null);
                  }}
                  className="px-3.5 py-2 bg-gradient-to-r from-[#d84b5a] to-[#e05364] hover:brightness-110 text-white rounded-full text-xs font-bold shadow-md transition cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <span>Open</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLatestNewOrderAlert(null)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition cursor-pointer"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            onClick={() => setActiveTab("orders")}
            className="bg-white p-4 sm:p-5 rounded-2xl border border-[#f1dede] shadow-xs cursor-pointer hover:border-[#d84b5a]/40 transition group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                Client Orders
              </span>
              {metrics.pendingOrders > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-red-100 text-red-600 font-bold">
                  {metrics.pendingOrders} New
                </span>
              )}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 flex items-center gap-2">
              <Inbox className="w-5 h-5 text-[#d84b5a]" /> {metrics.totalOrders}
            </div>
            <span className="text-[11px] text-gray-500 mt-0.5 block">
              {metrics.pendingOrders > 0 ? `${metrics.pendingOrders} pending requests` : "All fulfilled"}
            </span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#f1dede] shadow-xs">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Total Links
            </span>
            <div className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
              {metrics.totalLinks}
            </div>
            <span className="text-[11px] text-gray-500 mt-0.5 block">Generated</span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#f1dede] shadow-xs">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Active Links
            </span>
            <div className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">
              {metrics.activeLinks}
            </div>
            <span className="text-[11px] text-emerald-700 mt-0.5 block font-medium">
              Live & Accessible
            </span>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#f1dede] shadow-xs">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Total Views
            </span>
            <div className="text-xl sm:text-2xl font-bold text-[#d84b5a] mt-1">
              {metrics.totalViews}
            </div>
            <span className="text-[11px] text-gray-500 mt-0.5 block">Client Visits</span>
          </div>
        </div>

        {/* Primary Page Navigation Tabs */}
        <div className="flex border-b border-[#f1dede] gap-4 sm:gap-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-3 text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "orders"
                ? "border-[#d84b5a] text-[#d84b5a]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <Inbox className="w-4 h-4" /> Client Orders & Requests ({orders.length})
            {metrics.pendingOrders > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-500 text-white font-bold animate-pulse">
                {metrics.pendingOrders} New
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("links")}
            className={`pb-3 text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "links"
                ? "border-[#d84b5a] text-[#d84b5a]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Personalized Links ({links.length})
          </button>

          <button
            onClick={() => setActiveTab("create")}
            className={`pb-3 text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "create"
                ? "border-[#d84b5a] text-[#d84b5a]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <Plus className="w-4 h-4" /> Create New Link
          </button>

          <button
            onClick={() => setActiveTab("templates")}
            className={`pb-3 text-sm font-semibold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "templates"
                ? "border-[#d84b5a] text-[#d84b5a]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            All Templates ({templates.length})
          </button>
        </div>

        {/* ============================================================================== */}
        {/* TAB 0: CLIENT ORDERS & CUSTOMIZATION REQUESTS FROM CODEWITHABBY WEBSITE        */}
        {/* ============================================================================== */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Header with Search & Status Filter */}
            <div className="bg-white p-4 rounded-2xl border border-[#f1dede] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900 font-['Playfair_Display'] flex items-center gap-2">
                  <Inbox className="w-5 h-5 text-[#d84b5a]" /> Client Orders & Customization Requests
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Orders submitted on CodeWithAbby with customer messages, custom notes & uploaded photos.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                {/* Search */}
                <div className="relative flex-1 sm:w-60">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search by Order ID or name..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                  />
                </div>

                {/* Filter */}
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none text-gray-700 cursor-pointer"
                >
                  <option value="all">All Orders ({orders.length})</option>
                  <option value="pending">
                    Pending ({orders.filter((o) => o.custom_data?.status === "pending" || !o.custom_data?.status).length})
                  </option>
                  <option value="completed">
                    Completed ({orders.filter((o) => o.custom_data?.status === "completed").length})
                  </option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    playOrderChime();
                    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
                      new Notification("🔔 Test Order Alert!", {
                        body: "Abby, aapka order bell sound aur notification perfectly work kar raha hai!",
                        icon: "/icon-192.png"
                      });
                    } else {
                      requestNotificationPermission();
                    }
                    setLatestNewOrderAlert({
                      orderId: "TEST-9988",
                      clientName: "Priya Sharma",
                      tplName: "Interactive Birthday Wish Website",
                      receiverName: "Rahul"
                    });
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-[#d84b5a] bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  title="Test Order Bell Sound & Notification Alert"
                >
                  <BellRing className="w-3.5 h-3.5 animate-bounce" />
                  <span>Test Alert</span>
                </button>

                <button
                  type="button"
                  onClick={refreshOrders}
                  className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer"
                  title="Refresh Orders"
                >
                  Refresh
                </button>
              </div>
            </div>

            {/* Orders List */}
            {ordersLoading ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#f1dede]">
                <div className="w-8 h-8 border-3 border-[#EE95BB]/30 border-t-[#d84b5a] rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-xs text-gray-500">Loading incoming client orders...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#f1dede] shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-pink-50 text-[#d84b5a] flex items-center justify-center mx-auto mb-3">
                  <Inbox className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1">No Orders Found</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                  {orderSearchQuery || orderStatusFilter !== "all"
                    ? "No orders match your search filters."
                    : "When a customer submits an order on the CodeWithAbby website, their full message, custom letter, notes, and photos will appear right here!"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((ord) => {
                  const custom = ord.custom_data || {};
                  const orderId = custom.orderId || ord.slug.replace("order-", "").toUpperCase();
                  const tpl = getTemplate(ord.template_id || custom.templateId);
                  const isCompleted = custom.status === "completed";
                  const photos = custom.photos || [];
                  const customization = custom.customization || {};
                  const generatedSlug = custom.generatedSlug || (ord.slug && !ord.slug.startsWith("order-") ? ord.slug : null);
                  const isExpanded = expandedOrderIds.has(ord.id);
                  const customerName = ord.sender_name || custom.customerName || "Customer";
                  const receiverName = ord.receiver_name || custom.receiverName || "Recipient";
                  const liveUrl = generatedSlug ? `${window.location.origin}/p/${generatedSlug}` : null;
                  const voiceNote = customization.voiceNote || custom.voiceNoteUrl || custom.voiceNote || customization.audio;

                  // --------------------------------------------------------------------------
                  // 1. COMPACT VIEW (FOR COMPLETED ORDERS - DEFAULT COLLAPSED)
                  // --------------------------------------------------------------------------
                  if (isCompleted && !isExpanded) {
                    return (
                      <div
                        key={ord.id}
                        className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200 shadow-2xs hover:border-gray-300 transition flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                            #{orderId}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 truncate">
                              {customerName} <span className="text-gray-400 font-normal">➔</span> {receiverName}
                            </p>
                            <p className="text-[11px] text-gray-500 truncate">
                              {custom.templateName || tpl.name} • <span className="text-emerald-600 font-medium">{custom.price || "₹99"}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {liveUrl && (
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-pink-50 text-[#d84b5a] font-semibold flex items-center gap-1 hover:bg-pink-100 transition text-[11px]"
                            >
                              <ExternalLink className="w-3 h-3" /> /p/{generatedSlug}
                            </a>
                          )}

                          {custom.customerPhone && liveUrl && (
                            <a
                              href={`https://wa.me/${custom.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                `Hey ${customerName}! 🎉 Aapki personalized website for ${receiverName} is READY! ❤️✨\n\n🔗 Website Link:\n${liveUrl}\n\nCheck it out and let me know how you like it! 🚀`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 transition text-[11px]"
                              title="Send ready website link on WhatsApp"
                            >
                              <Phone className="w-3 h-3" /> WhatsApp
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleToggleOrderStatus(ord, "pending")}
                            className="px-2.5 py-1 rounded-lg border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-50 text-[11px] transition cursor-pointer"
                            title="Move back to Pending"
                          >
                            Reopen
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleOrderExpand(ord.id)}
                            className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold flex items-center gap-1 transition cursor-pointer text-[11px]"
                          >
                            Details <ChevronDown className="w-3 h-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(ord)}
                            className="p-1 text-gray-400 hover:text-red-600 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  // --------------------------------------------------------------------------
                  // 2. DETAILED VIEW (FOR PENDING ORDERS OR EXPANDED COMPLETED ORDERS)
                  // --------------------------------------------------------------------------
                  return (
                    <div
                      key={ord.id}
                      className="bg-white rounded-3xl p-5 sm:p-6 border border-[#f1dede] shadow-xs hover:shadow-md transition-all space-y-4"
                    >
                      {/* Top Bar: Order ID, Status, Timestamp */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 border border-gray-200">
                            #{orderId}
                          </span>
                          <span className="text-xs font-bold text-gray-900">
                            {custom.templateName || tpl.name}
                          </span>
                          <span className="text-[10px] bg-pink-50 text-[#d84b5a] px-2 py-0.5 rounded-full font-medium">
                            {tpl.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 ${
                              isCompleted
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {isCompleted ? "Completed" : "Pending Fulfillment"}
                          </span>

                          <span className="text-[11px] text-gray-400">
                            {ord.created_at ? new Date(ord.created_at).toLocaleString() : "Just now"}
                          </span>
                        </div>
                      </div>

                      {/* Customer Info & WhatsApp Contact */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-gray-50/70 border border-gray-100 text-xs">
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-semibold">Customer (From)</span>
                          <span className="font-bold text-gray-800">{customerName}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-semibold">Recipient (For)</span>
                          <span className="font-bold text-gray-800">{receiverName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-gray-400 block text-[10px] uppercase font-semibold">Order Price</span>
                            <span className="font-bold text-emerald-600">{custom.price || "₹99"}</span>
                          </div>
                          {custom.customerPhone && (
                            <a
                              href={`https://wa.me/${custom.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                `Hey ${customerName}! I saw your order #${orderId} on CodeWithAbby. Working on your surprise website now! 🚀`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1 transition text-[11px]"
                            >
                              <Phone className="w-3 h-3" /> WhatsApp
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Auto-Generated Live Link Delivery Banner */}
                      {liveUrl && (
                        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                              ✨ Live Website Ready to Share:
                            </span>
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-emerald-900 font-semibold hover:underline truncate block max-w-sm sm:max-w-md"
                            >
                              {liveUrl}
                            </a>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {custom.customerPhone && (
                              <a
                                href={`https://wa.me/${custom.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                  `Hey ${customerName}! 🎉 Your personalized website for ${receiverName} is READY! ❤️✨\n\n🔗 Tap here to open your surprise website:\n${liveUrl}\n\nCheck it out and let me know how you like it! 🚀`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-sm transition text-xs"
                                title="1-Click Send live website link on WhatsApp"
                              >
                                <Phone className="w-3.5 h-3.5" /> 🚀 Send on WhatsApp
                              </a>
                            )}

                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-semibold flex items-center gap-1 transition text-xs shadow-2xs"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview
                            </a>

                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(liveUrl);
                                alert("Live website link copied to clipboard! 📋");
                              }}
                              className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold flex items-center gap-1 transition text-xs shadow-2xs cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Voice Note / Audio Message (Option 1) */}
                      {voiceNote && (
                        <div className="p-3 bg-pink-50/50 rounded-2xl border border-pink-200/80 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-[#d84b5a] text-white flex items-center justify-center">
                              <Mic className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">Customer Attached Voice Note / Song</p>
                              <p className="text-[11px] text-gray-500">Plays when recipient opens letter</p>
                            </div>
                          </div>
                          <audio controls src={voiceNote} className="h-8 max-w-xs" />
                        </div>
                      )}

                      {/* Customization Details: What to change */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#d84b5a] flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" /> Customization Notes & Messages
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {Object.entries(customization).map(([k, v]) => {
                            if (!v || typeof v === "object" || k === "photo" || k === "photo2" || k === "photo3" || k === "voiceNote" || k === "audio") return null;
                            const textVal = String(v);
                            const isLong = textVal.length > 90 || textVal.includes("\n");
                            const isLetterExpanded = expandedLetterIds.has(`${ord.id}-${k}`);

                            if (isLong) {
                              return (
                                <div
                                  key={k}
                                  className="sm:col-span-2 p-3 rounded-2xl bg-pink-50/30 border border-pink-100 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-[#d84b5a] uppercase">
                                      {k.replace(/([A-Z])/g, " $1")}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => toggleLetterExpand(`${ord.id}-${k}`)}
                                      className="text-[11px] text-[#d84b5a] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      {isLetterExpanded ? (
                                        <>Show less <ChevronUp className="w-3 h-3" /></>
                                      ) : (
                                        <>Read full message ({textVal.length} chars) <ChevronDown className="w-3 h-3" /></>
                                      )}
                                    </button>
                                  </div>
                                  <p className="text-gray-800 whitespace-pre-wrap font-medium leading-relaxed">
                                    {isLetterExpanded ? textVal : `${textVal.slice(0, 110)}...`}
                                  </p>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={k}
                                className="p-2.5 rounded-xl border border-gray-100 bg-white"
                              >
                                <span className="text-[10px] font-semibold text-gray-400 uppercase block mb-0.5">
                                  {k.replace(/([A-Z])/g, " $1")}
                                </span>
                                <p className="text-gray-800 font-medium truncate">
                                  {textVal}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Attached Photos Gallery */}
                      {photos.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-[#d84b5a]" />
                              Customer Attached Photos ({photos.length})
                            </span>
                            <span className="text-[11px] text-emerald-600 font-medium">
                              ✓ {photos.length} photos delivered
                            </span>
                          </div>

                          <div className="flex items-center gap-3 overflow-x-auto pb-2">
                            {photos.map((p, pIdx) => (
                              <div
                                key={pIdx}
                                className="group relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-2xs"
                              >
                                <img
                                  src={p.dataUrl}
                                  alt={p.name || `Photo ${pIdx + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                />

                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 p-1">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedPhotoModal({ url: p.dataUrl, name: p.name || `Photo ${pIdx + 1}` })}
                                    className="p-1 rounded-md bg-white text-gray-800 text-[10px] cursor-pointer"
                                    title="Zoom"
                                  >
                                    <ZoomIn className="w-3 h-3" />
                                  </button>
                                  <a
                                    href={p.dataUrl}
                                    download={p.name || `order-${orderId}-photo-${pIdx + 1}.jpg`}
                                    className="p-1 rounded-md bg-[#d84b5a] text-white text-[10px] cursor-pointer"
                                    title="Download"
                                  >
                                    <Download className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Order Action Buttons */}
                      <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleGenerateFromOrder(ord)}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#d84b5a] to-[#EE95BB] hover:from-[#c33d4b] hover:to-[#df7ba4] text-white text-xs font-semibold tracking-wide flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> ⚡ 1-Click Generate / Edit Link
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleOrderStatus(ord, isCompleted ? "pending" : "completed")}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                              isCompleted
                                ? "border-gray-200 text-gray-600 hover:bg-gray-50"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isCompleted ? "Mark as Pending" : "Mark as Completed"}
                          </button>

                          {isCompleted && (
                            <button
                              type="button"
                              onClick={() => toggleOrderExpand(ord.id)}
                              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition cursor-pointer flex items-center gap-1"
                            >
                              Collapse <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(ord)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 1: PERSONALIZED LINKS (DROPDOWN WITH ARROW TO CHANGE TEMPLATE)             */}
        {/* ============================================================================== */}
        {activeTab === "links" && (
          <div className="space-y-4">
            {/* Header with Compact Template Dropdown Selector */}
            <div className="bg-white p-4 rounded-2xl border border-[#f1dede] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              {/* Dropdown Selector */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setTemplateDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100/90 border border-gray-200/90 px-3.5 py-2 rounded-2xl transition shadow-2xs group"
                >
                  <img
                    src={selectedViewTemplateObj?.thumbnailUrl}
                    alt={selectedViewTemplateObj?.name}
                    className="w-9 h-9 rounded-xl object-cover border border-gray-200"
                    onError={(e) => {
                      e.target.style.opacity = "0.7";
                    }}
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      {selectedViewTemplateObj?.name}
                      <span className="text-[10px] text-gray-400 font-normal">
                        ({currentTemplateLinks.length} links)
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-500">Click to switch template</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 group-hover:text-gray-700 ml-1 transition-transform duration-200 ${
                      templateDropdownOpen ? "rotate-180 text-[#d84b5a]" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {templateDropdownOpen && (
                  <div className="absolute left-0 top-full mt-2 w-72 sm:w-80 bg-white border border-[#f1dede] rounded-2xl shadow-xl z-50 p-2 space-y-1">
                    <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      Switch Template
                    </div>
                    <div
                      onClick={() => {
                        setCurrentViewTemplate("all");
                        setTemplateDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                        currentViewTemplate === "all"
                          ? "bg-[#d84b5a] text-white"
                          : "hover:bg-gray-50 text-gray-800"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center text-xs">✨</div>
                        <span className="text-xs font-semibold">All Templates (All Links)</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/10">
                        {links.length}
                      </span>
                    </div>
                    {templates.map((tpl) => {
                      const isSelected = currentViewTemplate === tpl.id;
                      const countForTpl = links.filter((l) => l.template_id === tpl.id).length;
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => {
                            setCurrentViewTemplate(tpl.id);
                            setTemplateDropdownOpen(false);
                          }}
                          className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                            isSelected
                              ? "bg-[#d84b5a] text-white"
                              : "hover:bg-gray-50 text-gray-800"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={tpl.thumbnailUrl}
                              alt=""
                              className="w-7 h-7 rounded-lg object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                            <span className="text-xs font-bold block">{tpl.name}</span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {countForTpl}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Search & Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search links..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <button
                  onClick={() => {
                    setSelectedTemplate(currentViewTemplate);
                    setActiveTab("create");
                  }}
                  className="px-3 py-1.5 bg-[#d84b5a] hover:bg-[#c33d4b] text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs transition shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> New Link
                </button>
              </div>
            </div>

            {/* Current Template Links Table */}
            <div className="bg-white rounded-2xl border border-[#f1dede] shadow-xs overflow-hidden">
              {loading ? (
                <div className="p-10 text-center text-gray-400 text-xs">
                  <div className="w-6 h-6 border-2 border-[#EE95BB]/30 border-t-[#d84b5a] rounded-full animate-spin mx-auto mb-2"></div>
                  Loading links...
                </div>
              ) : currentTemplateLinks.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                  <Heart className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="font-semibold text-gray-700 text-sm">
                    No links for {selectedViewTemplateObj?.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Click "New Link" to generate a personalized page with this template!
                  </p>
                  <button
                    onClick={() => {
                      setSelectedTemplate(currentViewTemplate);
                      setActiveTab("create");
                    }}
                    className="mt-3 px-3.5 py-1.5 rounded-xl bg-[#d84b5a] text-white text-xs font-semibold"
                  >
                    Create Link Now
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-[#f1dede] text-gray-500 uppercase tracking-wider text-[11px] font-semibold">
                        <th className="py-3 px-4">Link Slug</th>
                        <th className="py-3 px-4">Sender ➔ Receiver</th>
                        <th className="py-3 px-4 text-center">Views</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {currentTemplateLinks.map((link) => (
                        <tr key={link.id} className="hover:bg-gray-50/60 transition group">
                          {/* Slug */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md text-xs">
                                /p/{link.slug}
                              </span>
                              <button
                                onClick={() => handleCopy(link)}
                                className="p-1 text-gray-400 hover:text-gray-700 transition rounded"
                                title="Copy Share Link"
                              >
                                {copiedSlug === link.slug ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>

                          {/* Couple */}
                          <td className="py-3 px-4 font-medium text-gray-800">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[#d84b5a]">{link.sender_name}</span>
                              <span className="text-gray-400 mx-1">➔</span>
                              <span className="text-gray-900 font-semibold">
                                {link.receiver_name}
                              </span>
                            </div>
                          </td>

                          {/* Views */}
                          <td className="py-3 px-4 text-center text-gray-600 font-medium">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3 h-3 text-gray-400" />
                              {link.views_count || 0}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleActive(link)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold transition ${
                                link.is_active
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  link.is_active ? "bg-emerald-500" : "bg-gray-400"
                                }`}
                              />
                              {link.is_active ? "Active" : "Inactive"}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {/* QR Code Button */}
                              <button
                                onClick={() => setQrModalLink(link)}
                                className="p-1.5 text-gray-500 hover:text-[#d84b5a] hover:bg-red-50 rounded-lg transition"
                                title="Download Printable QR Card"
                              >
                                <QrCode className="w-4 h-4" />
                              </button>

                              {/* WhatsApp Share Button */}
                              <button
                                onClick={() => handleWhatsAppShare(link)}
                                className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                                title="Share on WhatsApp"
                              >
                                <Share2 className="w-4 h-4" />
                              </button>

                              <a
                                href={getShareableUrl(link)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                title="Open Link"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                              <button
                                onClick={() => handleOpenEdit(link)}
                                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                title="Edit Details"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeletingLink(link)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete Link"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 2: CREATE NEW LINK WITH INDIVIDUAL TEMPLATE PHOTOS & ALL EDITABLE FIELDS   */}
        {/* ============================================================================== */}
        {activeTab === "create" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#f1dede] shadow-sm">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 font-['Playfair_Display']">
                  Create Personalized Link
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Choose a template, change all its customizable content, and generate a client link.
                </p>
              </div>

              {createError && (
                <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <form onSubmit={handleCreateLink} className="space-y-5">
                {/* 1. Template Visual Picker (Each template with its unique original photo) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                    Choose Template ({templates.length} Available)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {templates.map((tpl) => {
                      const isSelected = selectedTemplate === tpl.id;
                      return (
                        <div
                          key={tpl.id}
                          data-template-id={tpl.id}
                          onClick={() => setSelectedTemplate(tpl.id)}
                          className={`cursor-pointer rounded-2xl border p-2.5 transition flex flex-col justify-between ${
                            isSelected
                              ? "border-[#d84b5a] bg-[#fcecee]/40 ring-2 ring-[#d84b5a]/30"
                              : "border-gray-200 bg-white hover:border-gray-300"
                          }`}
                        >
                          <div className="w-full h-24 rounded-xl overflow-hidden bg-gray-100 mb-2">
                            <img
                              src={tpl.thumbnailUrl || templateThumbnails[tpl.id]}
                              alt={tpl.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                if (tpl.id && templateThumbnails[tpl.id] && e.target.src !== templateThumbnails[tpl.id]) {
                                  e.target.src = templateThumbnails[tpl.id];
                                } else {
                                  e.target.style.opacity = "0.7";
                                }
                              }}
                            />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-900 block truncate">
                              {tpl.name}
                            </span>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {tpl.category}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. All Editable Fields For This Specific Template */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d84b5a] block">
                    All Editable Fields for {activeTemplateObj?.name}
                  </span>

                  {activeTemplateObj?.supportedFields?.map((field) => (
                    <div key={field.key}>
                      {field.type === "image" ? (
                        <ImageUploadField
                          label={field.label}
                          value={dynamicFormData[field.key] || ""}
                          onChange={(val) => handleDynamicFieldChange(field.key, val)}
                          required={field.required}
                        />
                      ) : field.type === "textarea" ? (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          <textarea
                            rows={4}
                            value={dynamicFormData[field.key] || ""}
                            onChange={(e) => handleDynamicFieldChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] resize-y"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            type="text"
                            required={field.required}
                            value={dynamicFormData[field.key] || ""}
                            onChange={(e) => handleDynamicFieldChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Voice Note / Audio Message (Option 1) */}
                <div className="p-4 rounded-2xl bg-white border border-pink-100 shadow-2xs space-y-2">
                  <AudioUploadField
                    label="Voice Note / Audio Message (Optional)"
                    value={dynamicFormData.voiceNote || ""}
                    onChange={(val) => handleDynamicFieldChange("voiceNote", val)}
                  />
                </div>

                {/* Custom Domain / Editable Prefix (Option 6: No domain purchase needed) */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <Globe2 className="w-3.5 h-3.5 text-[#d84b5a]" /> Custom Domain / URL Prefix (Option 6)
                    </label>
                    <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Edit Freely • No Domain Buying Needed
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Aap yahan client ke liye custom domain ya link prefix apni marzi se edit kar sakte hain (e.g. <code>https://priya.codewithabby.in</code> ya <code>{window.location.origin}/p/</code>):
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customDomainPrefix}
                      onChange={(e) => {
                        setCustomDomainPrefix(e.target.value);
                        if (typeof window !== "undefined") {
                          localStorage.setItem("abby_custom_domain_prefix", e.target.value);
                        }
                      }}
                      placeholder={`${window.location.origin}/p/`}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                    />
                    {customDomainPrefix && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomDomainPrefix("");
                          if (typeof window !== "undefined") {
                            localStorage.removeItem("abby_custom_domain_prefix");
                          }
                        }}
                        className="px-2.5 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-200/80 rounded-xl transition cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Custom Slug (Optional) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                    Custom Link Slug <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <div className="flex items-center">
                    <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-xs text-gray-500 font-mono">
                      {customDomainPrefix || "/p/"}
                    </span>
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) =>
                        setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ""))
                      }
                      placeholder="auto-generated if empty"
                      className="w-full px-4 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full py-3 px-4 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
                >
                  {creating ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate Personalized Link
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Success Result Card */}
            {createdLinkResult && (
              <div className="bg-emerald-50 border-2 border-emerald-300 p-5 rounded-3xl shadow-sm">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Personalized Link Successfully Created!
                </div>
                <p className="text-xs text-emerald-700 mb-3">
                  For {createdLinkResult.sender_name} ➔ {createdLinkResult.receiver_name}
                </p>

                <div className="bg-white p-3 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 mb-3">
                  <span className="font-mono text-xs text-gray-800 break-all select-all">
                    {getShareableUrl(createdLinkResult)}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setQrModalLink(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-pink-100 text-pink-700 text-xs font-semibold hover:bg-pink-200 flex items-center gap-1.5 transition"
                      title="Generate Printable QR Card"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Printable QR
                    </button>
                    <button
                      onClick={() => handleWhatsAppShare(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 flex items-center gap-1.5 transition shadow-xs"
                      title="Share directly to WhatsApp"
                    >
                      <Share2 className="w-3.5 h-3.5" /> WhatsApp
                    </button>
                    <button
                      onClick={() => handleCopy(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-[#d84b5a] text-white text-xs font-semibold hover:bg-[#c33d4b] flex items-center gap-1.5 transition shadow-sm"
                    >
                      {copiedSlug === createdLinkResult.slug ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Link
                        </>
                      )}
                    </button>
                    <a
                      href={getShareableUrl(createdLinkResult)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Test Open
                    </a>
                  </div>
                </div>

                <button
                  onClick={() => setCreatedLinkResult(null)}
                  className="text-xs text-emerald-800 hover:underline font-semibold"
                >
                  Create another link
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 3: REGISTERED TEMPLATES CATALOG                                            */}
        {/* ============================================================================== */}
        {activeTab === "templates" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-['Playfair_Display']">
                  Template Registry ({templates.length})
                </h2>
                <p className="text-xs text-gray-500">
                  All 6 website templates registered in CodeWithAbby engine.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="bg-white rounded-3xl border border-[#f1dede] shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-44 bg-gray-100 overflow-hidden group">
                    <img
                      src={tpl.thumbnailUrl || templateThumbnails[tpl.id]}
                      alt={tpl.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        if (tpl.id && templateThumbnails[tpl.id] && e.target.src !== templateThumbnails[tpl.id]) {
                          e.target.src = templateThumbnails[tpl.id];
                        } else {
                          e.target.style.opacity = "0.7";
                        }
                      }}
                    />
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500 text-white shadow-sm">
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 text-sm">{tpl.name}</h3>
                        <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                          {tpl.id}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{tpl.tagline}</p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      {tpl.liveUrl ? (
                        <a
                          href={tpl.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-[#d84b5a] hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open Website
                        </a>
                      ) : (
                        <span className="text-[11px] text-gray-400">Internal React</span>
                      )}

                      <button
                        onClick={() => {
                          setSelectedTemplate(tpl.id);
                          setActiveTab("create");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-xs font-semibold transition"
                      >
                        Use Template
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Footer Credit */}
        <footer className="pt-8 pb-4 text-center text-xs text-gray-400 border-t border-[#f1dede]">
          <span>Created by </span>
          <a
            href="https://codewithabby-portfolio.vercel.app/templates"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#d84b5a] hover:underline"
          >
            CodeWithAbby
          </a>
        </footer>
      </main>

      {/* ============================================================================== */}
      {/* QR PRINTABLE CARD MODAL                                                        */}
      {/* ============================================================================== */}
      {qrModalLink && (
        <QrCardModal
          link={qrModalLink}
          url={getShareableUrl(qrModalLink)}
          onClose={() => setQrModalLink(null)}
        />
      )}

      {/* ============================================================================== */}
      {/* EDIT MODAL                                                                     */}
      {/* ============================================================================== */}
      {editingLink && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl border border-[#f1dede] max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-1 font-['Playfair_Display']">
              Edit Personalized Link
            </h3>
            <p className="text-xs text-gray-500 mb-4 font-mono">/p/{editingLink.slug}</p>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.receiver_name || editFormData.receiverName || ""}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      receiver_name: e.target.value,
                      receiverName: e.target.value
                    }))
                  }
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sender Name
                </label>
                <input
                  type="text"
                  value={editFormData.sender_name || editFormData.senderName || ""}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      sender_name: e.target.value,
                      senderName: e.target.value
                    }))
                  }
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                />
              </div>

              {/* Dynamic fields from template definition */}
              {getTemplate(editingLink.template_id)?.supportedFields?.map((f) => {
                if (f.key === "receiverName" || f.key === "senderName") return null;
                return (
                  <div key={f.key}>
                    {f.type === "image" ? (
                      <ImageUploadField
                        label={f.label}
                        value={editFormData[f.key] || ""}
                        onChange={(val) =>
                          setEditFormData((p) => ({ ...p, [f.key]: val }))
                        }
                        required={f.required}
                      />
                    ) : f.type === "textarea" ? (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {f.label}
                        </label>
                        <textarea
                          rows={4}
                          value={editFormData[f.key] || ""}
                          onChange={(e) =>
                            setEditFormData((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] resize-y"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {f.label}
                        </label>
                        <input
                          type="text"
                          value={editFormData[f.key] || ""}
                          onChange={(e) =>
                            setEditFormData((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#d84b5a] hover:bg-[#c33d4b] rounded-xl shadow-xs transition disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* DELETE CONFIRMATION MODAL                                                      */}
      {/* ============================================================================== */}
      {deletingLink && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-3xl p-6 shadow-2xl border border-red-100 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Delete this link?</h3>
            <p className="text-xs text-gray-500 mb-6">
              Are you sure you want to delete{" "}
              <code className="font-mono text-red-600">/p/{deletingLink.slug}</code>? This action
              cannot be undone.
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingLink(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* FULLSCREEN PHOTO LIGHTBOX MODAL                                                */}
      {/* ============================================================================== */}
      {selectedPhotoModal && (
        <div
          onClick={() => setSelectedPhotoModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[92vh] w-full bg-neutral-900 rounded-3xl p-4 border border-white/20 shadow-2xl flex flex-col items-center cursor-default"
          >
            <div className="w-full flex items-center justify-between pb-3 mb-2 border-b border-white/10 text-white">
              <span className="text-xs font-mono font-medium truncate max-w-xs sm:max-w-md">
                {selectedPhotoModal.name}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={selectedPhotoModal.url}
                  download={selectedPhotoModal.name || "customer-photo.jpg"}
                  className="px-3 py-1.5 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Full Photo
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoModal(null)}
                  className="p-1.5 rounded-full bg-white/10 text-neutral-300 hover:text-white hover:bg-white/20 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] w-full overflow-hidden rounded-2xl flex items-center justify-center bg-black/50 p-2">
              <img
                src={selectedPhotoModal.url}
                alt={selectedPhotoModal.name}
                className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* PWA APP DOWNLOAD & INSTALL INSTRUCTIONS MODAL                                 */}
      {/* ============================================================================== */}
      {showInstallGuideModal && (
        <div
          onClick={() => setShowInstallGuideModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#f1dede] space-y-5 cursor-default"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#d84b5a] to-[#c43343] text-white flex items-center justify-center shadow-sm">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Install Admin App</h3>
                  <p className="text-[11px] text-gray-500">Download & install as a native phone/desktop app</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismissInstallModal}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>📱</span> Android Phone / Chrome:
                </p>
                <p className="text-gray-600">
                  Chrome browser ke top-right <b>three dots (⋮)</b> menu par tap karein aur <b>"Install App"</b> ya <b>"Add to Home screen"</b> choose karein.
                </p>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>🍏</span> iPhone / iPad (Safari):
                </p>
                <p className="text-gray-600">
                  Safari mein niche <b>Share icon (📤)</b> par tap karein aur list se <b>"Add to Home Screen" (➕)</b> par click karein.
                </p>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>💻</span> Laptop / Desktop (Chrome / Edge):
                </p>
                <p className="text-gray-600">
                  Browser ke address bar ke right side mein <b>Install App (💻 / ⬇️)</b> icon par click karein.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismissInstallModal}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#d84b5a] to-[#c43343] text-white font-bold text-xs shadow-md hover:opacity-95 transition cursor-pointer"
            >
              Theek Hai, Samajh Gaya! 👍
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
