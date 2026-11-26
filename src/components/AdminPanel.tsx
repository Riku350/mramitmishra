import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ScrollText,
  BedDouble,
  IndianRupee,
  Sparkles,
  Image as ImageIcon,
  ClipboardList,
  UserCog,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  Database,
  AlertTriangle,
} from 'lucide-react';
import {
  useApp,
  LodgeRule,
  Room,
  Facility,
  GalleryItem,
  Booking,
} from '../AppContext';
import { HOSTEL_ASSETS, RuleVariant } from '../data/hostelRules';

type AdminSection =
  | 'dashboard'
  | 'rules'
  | 'rooms'
  | 'prices'
  | 'facilities'
  | 'gallery'
  | 'bookings'
  | 'owner';

const ADMIN_TABS: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'rules', label: 'Hostel Rules', icon: ScrollText },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
  { id: 'prices', label: 'Rent & Prices', icon: IndianRupee },
  { id: 'facilities', label: 'Facilities', icon: Sparkles },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'bookings', label: 'Bookings', icon: ClipboardList },
  { id: 'owner', label: 'Owner & Contact', icon: UserCog },
];

const ICON_OPTIONS = [
  { value: 'wallet', label: 'Wallet / Rent' },
  { value: 'id-card', label: 'ID Proof' },
  { value: 'brush', label: 'Cleaning Brush' },
  { value: 'user-x', label: 'No Guests' },
  { value: 'door-closed', label: 'Gate Timing' },
  { value: 'calendar-clock', label: '1 Month Notice' },
  { value: 'sparkles', label: 'Clean Room' },
  { value: 'lightbulb-fan', label: 'Light & Fan' },
  { value: 'droplet', label: 'Save Water' },
  { value: 'wrench', label: 'Tap / Maintenance' },
  { value: 'calendar-check', label: 'Rent Date' },
  { value: 'bath', label: 'Bathroom Cleaning' },
  { value: 'home', label: 'Room Discipline' },
  { value: 'alert-triangle', label: 'Warning / Notice' },
  { value: 'volume-x', label: 'No Noise' },
  { value: 'plug-zap', label: 'Electrical Devices' },
  { value: 'bike', label: 'Vehicle / Valuables' },
  { value: 'shield', label: 'General Safety' },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15';
const labelClass = 'block text-xs font-semibold text-slate-700 mb-1.5';

function ConfirmDeleteModal({
  title,
  message,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-lg space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-medium hover:bg-amber-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel() {
  const {
    isAdmin,
    rooms,
    facilities,
    gallery,
    rules,
    hasFirestoreRules,
    bookings,
    generalSettings,
    contactSettings,
    locationSettings,
    parkingSettings,
    rooftopSettings,
    ownerProfile,
    seedInitialData,
    seedStandardRules,
    addRule,
    updateRule,
    deleteRule,
    reorderRule,
    addRoom,
    updateRoom,
    deleteRoom,
    addFacility,
    updateFacility,
    deleteFacility,
    addGalleryItem,
    deleteGalleryItem,
    updateGeneralSettings,
    updateContactSettings,
    updateLocationSettings,
    updateParkingSettings,
    updateRooftopSettings,
    updateOwnerProfile,
    updateBookingStatus,
    showToast,
  } = useApp();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [busy, setBusy] = useState(false);

  // Rule modal state
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleForm, setRuleForm] = useState({
    title: '',
    description: '',
    englishLabel: '',
    icon: 'shield',
    variant: 'default' as RuleVariant,
    category: 'discipline',
    highlightsText: '',
    sortOrder: 1,
    enabled: true,
  });

  // Room modal state
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomForm, setRoomForm] = useState({
    name: '',
    roomNumber: '',
    roomType: 'Standard Room',
    size: '',
    maxGuests: 2,
    price1: '',
    price2: '',
    price3: '',
    price4: '',
    extraPersonPrice: '',
    facilitiesText: 'Bed, Fan, Light, Study Table',
    status: 'available' as Room['status'],
    description: '',
    imageUrl: HOSTEL_ASSETS.roomPreview,
    sortOrder: 1,
  });

  // Facility quick add state
  const [facilityForm, setFacilityForm] = useState({
    name: '',
    icon: '✨',
    description: '',
  });

  // Gallery quick add state
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'lodge' as GalleryItem['category'],
    imageUrl: HOSTEL_ASSETS.lodgeExterior,
    description: '',
  });

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'rule' | 'room' | 'facility' | 'gallery';
    id: string;
    label: string;
  } | null>(null);

  // Controlled forms for settings
  const [pricesDraft, setPricesDraft] = useState({
    startingPrice: generalSettings.startingPrice?.toString() ?? '',
    defaultPrice1: generalSettings.defaultPrice1?.toString() ?? '',
    defaultPrice2: generalSettings.defaultPrice2?.toString() ?? '',
    defaultPrice3: generalSettings.defaultPrice3?.toString() ?? '',
    defaultPrice4: generalSettings.defaultPrice4?.toString() ?? '',
    priceNote: generalSettings.priceNote || '',
    checkInTime: generalSettings.checkInTime || '',
    checkOutTime: generalSettings.checkOutTime || '',
  });

  const [generalDraft, setGeneralDraft] = useState({
    lodgeName: generalSettings.lodgeName,
    lodgeNameHindi: generalSettings.lodgeNameHindi,
    introGreeting: generalSettings.introGreeting,
    introSubtitle: generalSettings.introSubtitle,
    homeTagline: generalSettings.homeTagline,
    aboutLodge: generalSettings.aboutLodge,
  });

  const [ownerDraft, setOwnerDraft] = useState({ ...ownerProfile });
  const [contactDraft, setContactDraft] = useState({ ...contactSettings });
  const [locationDraft, setLocationDraft] = useState({ ...locationSettings });
  const [parkingDraft, setParkingDraft] = useState({ ...parkingSettings });
  const [rooftopDraft, setRooftopDraft] = useState({
    ...rooftopSettings,
    featuresText: (rooftopSettings.features || []).join(', '),
  });

  useEffect(() => {
    setPricesDraft({
      startingPrice: generalSettings.startingPrice?.toString() ?? '',
      defaultPrice1: generalSettings.defaultPrice1?.toString() ?? '',
      defaultPrice2: generalSettings.defaultPrice2?.toString() ?? '',
      defaultPrice3: generalSettings.defaultPrice3?.toString() ?? '',
      defaultPrice4: generalSettings.defaultPrice4?.toString() ?? '',
      priceNote: generalSettings.priceNote || '',
      checkInTime: generalSettings.checkInTime || '',
      checkOutTime: generalSettings.checkOutTime || '',
    });
    setGeneralDraft({
      lodgeName: generalSettings.lodgeName,
      lodgeNameHindi: generalSettings.lodgeNameHindi,
      introGreeting: generalSettings.introGreeting,
      introSubtitle: generalSettings.introSubtitle,
      homeTagline: generalSettings.homeTagline,
      aboutLodge: generalSettings.aboutLodge,
    });
  }, [generalSettings]);

  useEffect(() => setOwnerDraft({ ...ownerProfile }), [ownerProfile]);
  useEffect(() => setContactDraft({ ...contactSettings }), [contactSettings]);
  useEffect(() => setLocationDraft({ ...locationSettings }), [locationSettings]);
  useEffect(() => setParkingDraft({ ...parkingSettings }), [parkingSettings]);
  useEffect(() => {
    setRooftopDraft({
      ...rooftopSettings,
      featuresText: (rooftopSettings.features || []).join(', '),
    });
  }, [rooftopSettings]);

  if (!isAdmin) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-2">
        <h2 className="text-lg font-bold text-slate-900">Admin Access Required</h2>
        <p className="text-sm text-slate-600">
          Ye panel sirf hostel owner / authorized admin account ke liye hai.
        </p>
      </div>
    );
  }

  const parseNumberOrNull = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  const openNewRuleModal = () => {
    setEditingRuleId(null);
    setRuleForm({
      title: '',
      description: '',
      englishLabel: '',
      icon: 'shield',
      variant: 'default',
      category: 'discipline',
      highlightsText: '',
      sortOrder: rules.length + 1,
      enabled: true,
    });
    setRuleModalOpen(true);
  };

  const openEditRuleModal = (rule: LodgeRule) => {
    setEditingRuleId(rule.id);
    setRuleForm({
      title: rule.title || '',
      description: rule.description || '',
      englishLabel: rule.englishLabel || '',
      icon: rule.icon || 'shield',
      variant: rule.variant || 'default',
      category: rule.category || 'discipline',
      highlightsText: (rule.highlights || []).join(', '),
      sortOrder: rule.sortOrder ?? 1,
      enabled: Boolean(rule.enabled),
    });
    setRuleModalOpen(true);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleForm.title.trim()) {
      showToast('Rule title jaroori hai.', 'info');
      return;
    }
    setBusy(true);
    try {
      const payload: Omit<LodgeRule, 'id'> = {
        title: ruleForm.title.trim(),
        description: ruleForm.description.trim(),
        englishLabel: ruleForm.englishLabel.trim(),
        icon: ruleForm.icon,
        variant: ruleForm.variant,
        category: ruleForm.category,
        highlights: ruleForm.highlightsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sortOrder: Number(ruleForm.sortOrder) || 1,
        enabled: ruleForm.enabled,
      };
      if (editingRuleId && hasFirestoreRules) {
        await updateRule(editingRuleId, payload);
      } else {
        await addRule(payload);
      }
      setRuleModalOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const openNewRoomModal = () => {
    setEditingRoomId(null);
    setRoomForm({
      name: '',
      roomNumber: '',
      roomType: 'Standard Student Room',
      size: '',
      maxGuests: 2,
      price1: '',
      price2: '',
      price3: '',
      price4: '',
      extraPersonPrice: '',
      facilitiesText: 'Bed, Fan, Light, Study Table',
      status: 'available',
      description: '',
      imageUrl: HOSTEL_ASSETS.roomPreview,
      sortOrder: rooms.length + 1,
    });
    setRoomModalOpen(true);
  };

  const openEditRoomModal = (room: Room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      name: room.name || '',
      roomNumber: room.roomNumber || '',
      roomType: room.roomType || '',
      size: room.size || '',
      maxGuests: room.maxGuests || 2,
      price1: room.price1 != null ? String(room.price1) : '',
      price2: room.price2 != null ? String(room.price2) : '',
      price3: room.price3 != null ? String(room.price3) : '',
      price4: room.price4 != null ? String(room.price4) : '',
      extraPersonPrice: room.extraPersonPrice != null ? String(room.extraPersonPrice) : '',
      facilitiesText: (room.facilities || []).join(', '),
      status: room.status || 'available',
      description: room.description || '',
      imageUrl: room.imageUrl || HOSTEL_ASSETS.roomPreview,
      sortOrder: room.sortOrder ?? 1,
    });
    setRoomModalOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.name.trim() || !roomForm.roomNumber.trim()) {
      showToast('Room name aur room number jaroori hai.', 'info');
      return;
    }
    setBusy(true);
    try {
      const payload: Omit<Room, 'id'> = {
        name: roomForm.name.trim(),
        roomNumber: roomForm.roomNumber.trim(),
        roomType: roomForm.roomType.trim() || 'Student Room',
        size: roomForm.size.trim(),
        maxGuests: Math.max(1, Number(roomForm.maxGuests) || 1),
        price1: parseNumberOrNull(roomForm.price1),
        price2: parseNumberOrNull(roomForm.price2),
        price3: parseNumberOrNull(roomForm.price3),
        price4: parseNumberOrNull(roomForm.price4),
        extraPersonPrice: parseNumberOrNull(roomForm.extraPersonPrice),
        facilities: roomForm.facilitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        status: roomForm.status,
        description: roomForm.description.trim(),
        imageUrl: roomForm.imageUrl.trim(),
        sortOrder: Number(roomForm.sortOrder) || rooms.length + 1,
      };
      if (editingRoomId) {
        await updateRoom(editingRoomId, payload);
      } else {
        await addRoom(payload);
      }
      setRoomModalOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      if (deleteTarget.type === 'rule') await deleteRule(deleteTarget.id);
      if (deleteTarget.type === 'room') await deleteRoom(deleteTarget.id);
      if (deleteTarget.type === 'facility') await deleteFacility(deleteTarget.id);
      if (deleteTarget.type === 'gallery') await deleteGalleryItem(deleteTarget.id);
    } finally {
      setDeleteTarget(null);
      setBusy(false);
    }
  };

  const sortedRules = [...rules].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Admin Panel
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Hostel rules, rooms, rent, facilities aur contact details yahin se manage karein.
          </p>
        </div>
        {!hasFirestoreRules && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await seedStandardRules();
              } finally {
                setBusy(false);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors self-start sm:self-auto"
          >
            <Database className="w-4 h-4" />
            <span>Load 17 Rules to Database</span>
          </button>
        )}
      </div>

      {/* Horizontal Admin Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-3">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* DASHBOARD */}
      {section === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Active Rules</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {rules.filter((r) => r.enabled).length} / {rules.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {hasFirestoreRules ? 'Synced with Firebase' : 'Showing default 17 rules'}
              </p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Rooms</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{rooms.length}</p>
              <p className="text-xs text-emerald-700 mt-1 tabular-nums">
                {rooms.filter((r) => r.status === 'available').length} available
              </p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Facilities</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {facilities.filter((f) => f.enabled).length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Enabled for students</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Room Inquiries</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {bookings.length}
              </p>
              <p className="text-xs text-blue-700 mt-1 tabular-nums">
                {bookings.filter((b) => b.status === 'pending').length} pending
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">Quick Setup</h2>
              <p className="text-sm text-slate-600">
                Ek click me sabhi 17 standard hostel rules aur starter facilities Firebase me save
                karein, phir kabhi bhi edit karein.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await seedInitialData();
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 transition-colors shrink-0"
            >
              <Database className="w-4 h-4" />
              <span>Load Starter Data</span>
            </button>
          </div>
        </div>
      )}

      {/* HOSTEL RULES MANAGEMENT */}
      {section === 'rules' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Hostel Rules</h2>
              <p className="text-xs text-slate-500">
                Add, edit, delete, reorder (up/down) aur enable/disable karein.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!hasFirestoreRules && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await seedStandardRules();
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50"
                >
                  <Database className="w-4 h-4" />
                  <span>Save 17 Rules to Edit</span>
                </button>
              )}
              <button
                type="button"
                onClick={openNewRuleModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Rule</span>
              </button>
            </div>
          </div>

          {!hasFirestoreRules && (
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4 text-sm text-blue-900">
              Abhi default 17 hostel rules dikh rahe hain. Inhe edit, reorder ya toggle karne ke
              liye upar <strong>“Save 17 Rules to Edit”</strong> button par click karein.
            </div>
          )}

          <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {sortedRules.map((rule, idx) => (
              <div
                key={rule.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  rule.enabled ? '' : 'bg-slate-50/70 opacity-75'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      #{rule.sortOrder ?? idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{rule.title}</h3>
                    <span className="text-xs text-slate-400">· {rule.category || 'discipline'}</span>
                    {!rule.enabled && (
                      <span className="text-xs font-medium text-amber-700">· Hidden</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>
                  {rule.englishLabel && (
                    <p className="text-xs font-medium text-blue-700">{rule.englishLabel}</p>
                  )}
                </div>

                {hasFirestoreRules && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Toggle Enable / Disable */}
                    <button
                      type="button"
                      onClick={() => updateRule(rule.id, { enabled: !rule.enabled })}
                      title={rule.enabled ? 'Disable Rule' : 'Enable Rule'}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        rule.enabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {rule.enabled ? 'Enabled' : 'Disabled'}
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderRule(rule.id, 'up')}
                      aria-label="Move rule up"
                      className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedRules.length - 1}
                      onClick={() => reorderRule(rule.id, 'down')}
                      aria-label="Move rule down"
                      className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditRuleModal(rule)}
                      aria-label="Edit rule"
                      className="w-8 h-8 rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 flex items-center justify-center"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'rule', id: rule.id, label: rule.title })
                      }
                      aria-label="Delete rule"
                      className="w-8 h-8 rounded-lg border border-slate-200 text-amber-700 hover:bg-amber-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ROOMS MANAGEMENT */}
      {section === 'rooms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Rooms</h2>
              <p className="text-xs text-slate-500">Student rooms add, edit ya status update karein.</p>
            </div>
            <button
              type="button"
              onClick={openNewRoomModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              <span>Add Room</span>
            </button>
          </div>

          {rooms.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">Abhi koi room add nahi hai.</p>
              <p className="text-xs text-slate-500">
                Upar “Add Room” button par click karke pehla room add karein.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Room #{room.roomNumber} · {room.roomType}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{room.name}</h3>
                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        {room.price1 != null ? `1 Student: ₹${room.price1}/mo` : 'Rent not set'}
                        {room.price2 != null ? ` · 2 Students: ₹${room.price2}/mo` : ''}
                      </p>
                    </div>
                    <select
                      value={room.status}
                      onChange={(e) =>
                        updateRoom(room.id, { status: e.target.value as Room['status'] })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="available">Available</option>
                      <option value="occupied">Occupied</option>
                      <option value="cleaning">Cleaning</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openEditRoomModal(room)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'room', id: room.id, label: room.name })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-amber-700 hover:bg-amber-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RENT & PRICES */}
      {section === 'prices' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await updateGeneralSettings({
                startingPrice: parseNumberOrNull(pricesDraft.startingPrice),
                defaultPrice1: parseNumberOrNull(pricesDraft.defaultPrice1),
                defaultPrice2: parseNumberOrNull(pricesDraft.defaultPrice2),
                defaultPrice3: parseNumberOrNull(pricesDraft.defaultPrice3),
                defaultPrice4: parseNumberOrNull(pricesDraft.defaultPrice4),
                priceNote: pricesDraft.priceNote,
                checkInTime: pricesDraft.checkInTime,
                checkOutTime: pricesDraft.checkOutTime,
              });
            } finally {
              setBusy(false);
            }
          }}
          className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5 max-w-3xl"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">Monthly Rent & Timings</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rent blank chhodne par students ko “Rent admin dwara update hoga” dikhega.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Starting Monthly Rent (₹)</label>
              <input
                type="number"
                min="0"
                value={pricesDraft.startingPrice}
                onChange={(e) => setPricesDraft({ ...pricesDraft, startingPrice: e.target.value })}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>1 Student Rent (₹ / month)</label>
              <input
                type="number"
                min="0"
                value={pricesDraft.defaultPrice1}
                onChange={(e) => setPricesDraft({ ...pricesDraft, defaultPrice1: e.target.value })}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>2 Students Sharing Rent (₹ / month)</label>
              <input
                type="number"
                min="0"
                value={pricesDraft.defaultPrice2}
                onChange={(e) => setPricesDraft({ ...pricesDraft, defaultPrice2: e.target.value })}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>3 Students Sharing Rent (₹ / month)</label>
              <input
                type="number"
                min="0"
                value={pricesDraft.defaultPrice3}
                onChange={(e) => setPricesDraft({ ...pricesDraft, defaultPrice3: e.target.value })}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Rent Note</label>
            <textarea
              rows={2}
              value={pricesDraft.priceNote}
              onChange={(e) => setPricesDraft({ ...pricesDraft, priceNote: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              <span>Save Rent Settings</span>
            </button>
          </div>
        </form>
      )}

      {/* FACILITIES, PARKING & ROOFTOP */}
      {section === 'facilities' && (
        <div className="space-y-6">
          {/* Add Facility */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!facilityForm.name.trim()) return;
              setBusy(true);
              try {
                await addFacility({
                  name: facilityForm.name.trim(),
                  icon: facilityForm.icon.trim() || '✨',
                  description: facilityForm.description.trim(),
                  enabled: true,
                  sortOrder: facilities.length + 1,
                });
                setFacilityForm({ name: '', icon: '✨', description: '' });
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">Add Facility</h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Icon</label>
                <input
                  value={facilityForm.icon}
                  onChange={(e) => setFacilityForm({ ...facilityForm, icon: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-4">
                <label className={labelClass}>Facility Name</label>
                <input
                  required
                  value={facilityForm.name}
                  onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                  placeholder="e.g. Clean Drinking Water"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-6">
                <label className={labelClass}>Short Description</label>
                <input
                  value={facilityForm.description}
                  onChange={(e) =>
                    setFacilityForm({ ...facilityForm, description: e.target.value })
                  }
                  placeholder="Short student-friendly detail"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Facility</span>
              </button>
            </div>
          </form>

          {/* Existing Facilities */}
          <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100">
            {facilities.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 text-center">
                Koi facility saved nahi hai.
              </div>
            ) : (
              facilities.map((f: Facility) => (
                <div key={f.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg">{f.icon || '✨'}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{f.name}</p>
                      <p className="text-xs text-slate-500 truncate">{f.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateFacility(f.id, { enabled: !f.enabled })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        f.enabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      {f.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'facility', id: f.id, label: f.name })
                      }
                      className="w-8 h-8 rounded-lg border border-slate-200 text-amber-700 hover:bg-amber-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Parking & Rooftop Editors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await updateParkingSettings(parkingDraft);
                } finally {
                  setBusy(false);
                }
              }}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900">Parking Settings</h3>
              <div>
                <label className={labelClass}>Headline</label>
                <input
                  value={parkingDraft.headline}
                  onChange={(e) => setParkingDraft({ ...parkingDraft, headline: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Capacity / Space Info</label>
                <input
                  value={parkingDraft.capacity}
                  onChange={(e) => setParkingDraft({ ...parkingDraft, capacity: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Parking Note</label>
                <textarea
                  rows={2}
                  value={parkingDraft.rules}
                  onChange={(e) => setParkingDraft({ ...parkingDraft, rules: e.target.value })}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Save Parking
              </button>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await updateRooftopSettings({
                    available: rooftopDraft.available,
                    headline: rooftopDraft.headline,
                    description: rooftopDraft.description,
                    features: rooftopDraft.featuresText
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                    imageUrl: rooftopDraft.imageUrl,
                  });
                } finally {
                  setBusy(false);
                }
              }}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900">Rooftop Settings</h3>
              <div>
                <label className={labelClass}>Headline</label>
                <input
                  value={rooftopDraft.headline}
                  onChange={(e) => setRooftopDraft({ ...rooftopDraft, headline: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={rooftopDraft.description}
                  onChange={(e) =>
                    setRooftopDraft({ ...rooftopDraft, description: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Highlights (comma separated)</label>
                <input
                  value={rooftopDraft.featuresText}
                  onChange={(e) =>
                    setRooftopDraft({ ...rooftopDraft, featuresText: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Save Rooftop
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GALLERY */}
      {section === 'gallery' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!galleryForm.title.trim() || !galleryForm.imageUrl.trim()) return;
              setBusy(true);
              try {
                await addGalleryItem(galleryForm);
                setGalleryForm({
                  title: '',
                  category: 'lodge',
                  imageUrl: HOSTEL_ASSETS.lodgeExterior,
                  description: '',
                });
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">Add Hostel Photo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Title</label>
                <input
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  placeholder="e.g. Clean Student Room"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select
                  value={galleryForm.category}
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      category: e.target.value as GalleryItem['category'],
                    })
                  }
                  className={inputClass}
                >
                  <option value="lodge">Hostel Building</option>
                  <option value="rooms">Rooms</option>
                  <option value="parking">Parking</option>
                  <option value="rooftop">Rooftop</option>
                  <option value="bathroom">Bathroom</option>
                  <option value="surroundings">Surroundings</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Image URL</label>
                <input
                  required
                  value={galleryForm.imageUrl}
                  onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Photo</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full aspect-video object-cover bg-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 capitalize">{item.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'gallery', id: item.id, label: item.title })
                    }
                    className="w-8 h-8 rounded-lg border border-slate-200 text-amber-700 hover:bg-amber-50 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOOKINGS / INQUIRIES */}
      {section === 'bookings' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100">
          {bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Abhi koi room inquiry ya booking nahi aayi hai.
            </div>
          ) : (
            bookings.map((b: Booking) => (
              <div
                key={b.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900">
                    {b.guestName}{' '}
                    <span className="font-normal text-slate-500">· {b.roomName}</span>
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    Phone: {b.guestPhone || '—'} · Students: {b.guestsCount} · Shifting:{' '}
                    {b.checkInDate || 'TBD'}
                  </p>
                  {b.notes && <p className="text-xs text-slate-500">Note: {b.notes}</p>}
                </div>
                <select
                  value={b.status}
                  onChange={(e) =>
                    updateBookingStatus(b.id, e.target.value as Booking['status'])
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 self-start sm:self-auto"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked In</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* OWNER, GENERAL & CONTACT */}
      {section === 'owner' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* General Info */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await updateGeneralSettings(generalDraft);
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Hostel Welcome & Branding</h3>
            <div>
              <label className={labelClass}>Welcome Heading</label>
              <input
                value={generalDraft.introGreeting}
                onChange={(e) =>
                  setGeneralDraft({ ...generalDraft, introGreeting: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Welcome Subtitle</label>
              <input
                value={generalDraft.introSubtitle}
                onChange={(e) =>
                  setGeneralDraft({ ...generalDraft, introSubtitle: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Motivation Line</label>
              <input
                value={generalDraft.homeTagline}
                onChange={(e) =>
                  setGeneralDraft({ ...generalDraft, homeTagline: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>About Hostel</label>
              <textarea
                rows={3}
                value={generalDraft.aboutLodge}
                onChange={(e) =>
                  setGeneralDraft({ ...generalDraft, aboutLodge: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Save Branding
            </button>
          </form>

          {/* Owner Profile */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await updateOwnerProfile(ownerDraft);
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Owner / Warden Profile</h3>
            <div>
              <label className={labelClass}>Owner Name</label>
              <input
                value={ownerDraft.name}
                onChange={(e) => setOwnerDraft({ ...ownerDraft, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Role / Title</label>
              <input
                value={ownerDraft.role}
                onChange={(e) => setOwnerDraft({ ...ownerDraft, role: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>About Message for Students</label>
              <textarea
                rows={3}
                value={ownerDraft.about}
                onChange={(e) => setOwnerDraft({ ...ownerDraft, about: e.target.value })}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Save Owner Profile
            </button>
          </form>

          {/* Contact Details */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await updateContactSettings(contactDraft);
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Contact Details</h3>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                value={contactDraft.phone}
                onChange={(e) => setContactDraft({ ...contactDraft, phone: e.target.value })}
                placeholder="+91 ..."
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>WhatsApp Number</label>
              <input
                value={contactDraft.whatsapp}
                onChange={(e) => setContactDraft({ ...contactDraft, whatsapp: e.target.value })}
                placeholder="91..."
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={contactDraft.email}
                onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Visiting Note</label>
              <input
                value={contactDraft.otherInfo}
                onChange={(e) => setContactDraft({ ...contactDraft, otherInfo: e.target.value })}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Save Contact
            </button>
          </form>

          {/* Location Details */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await updateLocationSettings(locationDraft);
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">Hostel Location</h3>
            <div>
              <label className={labelClass}>Full Address</label>
              <textarea
                rows={2}
                value={locationDraft.address}
                onChange={(e) => setLocationDraft({ ...locationDraft, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Landmark</label>
                <input
                  value={locationDraft.landmark}
                  onChange={(e) =>
                    setLocationDraft({ ...locationDraft, landmark: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>City</label>
                <input
                  value={locationDraft.city}
                  onChange={(e) => setLocationDraft({ ...locationDraft, city: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Google Maps URL</label>
              <input
                value={locationDraft.googleMapsUrl}
                onChange={(e) =>
                  setLocationDraft({ ...locationDraft, googleMapsUrl: e.target.value })
                }
                placeholder="https://maps.google.com/..."
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Save Location
            </button>
          </form>
        </div>
      )}

      {/* ADD / EDIT RULE MODAL */}
      {ruleModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setRuleModalOpen(false)}
        >
          <form
            onSubmit={handleSaveRule}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingRuleId ? 'Edit Hostel Rule' : 'Add New Hostel Rule'}
              </h3>
              <button
                type="button"
                onClick={() => setRuleModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className={labelClass}>Rule Title</label>
                <input
                  required
                  value={ruleForm.title}
                  onChange={(e) => setRuleForm({ ...ruleForm, title: e.target.value })}
                  placeholder="e.g. Gate Timing"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Short Rule Text (Hindi / Hinglish)</label>
                <textarea
                  rows={3}
                  value={ruleForm.description}
                  onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
                  placeholder="Simple 1-2 line rule description"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Simple English Label</label>
                <input
                  value={ruleForm.englishLabel}
                  onChange={(e) => setRuleForm({ ...ruleForm, englishLabel: e.target.value })}
                  placeholder="e.g. Gate Closing Time — 9:00 PM"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Icon</label>
                  <select
                    value={ruleForm.icon}
                    onChange={(e) => setRuleForm({ ...ruleForm, icon: e.target.value })}
                    className={inputClass}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={ruleForm.category}
                    onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })}
                    className={inputClass}
                  >
                    <option value="rent">Rent & Notice</option>
                    <option value="room">Room & Cleaning</option>
                    <option value="utilities">Utilities</option>
                    <option value="discipline">Discipline & Safety</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Card Style</label>
                  <select
                    value={ruleForm.variant}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, variant: e.target.value as RuleVariant })
                    }
                    className={inputClass}
                  >
                    <option value="default">Standard White</option>
                    <option value="important">Important (Soft Blue Border)</option>
                    <option value="warning">Warning (Soft Amber Tint)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={ruleForm.sortOrder}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, sortOrder: Number(e.target.value) || 1 })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Key Highlights (comma separated)</label>
                <input
                  value={ruleForm.highlightsText}
                  onChange={(e) => setRuleForm({ ...ruleForm, highlightsText: e.target.value })}
                  placeholder="e.g. Aadhaar Card, Student Mobile No."
                  className={inputClass}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={ruleForm.enabled}
                  onChange={(e) => setRuleForm({ ...ruleForm, enabled: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Visible to students (Enabled)</span>
              </label>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRuleModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                Save Rule
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT ROOM MODAL */}
      {roomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setRoomModalOpen(false)}
        >
          <form
            onSubmit={handleSaveRoom}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingRoomId ? 'Edit Room' : 'Add Student Room'}
              </h3>
              <button
                type="button"
                onClick={() => setRoomModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Room Name</label>
                  <input
                    required
                    value={roomForm.name}
                    onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                    placeholder="e.g. Single Study Room"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Room Number</label>
                  <input
                    required
                    value={roomForm.roomNumber}
                    onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                    placeholder="e.g. 101"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Room Type</label>
                  <input
                    value={roomForm.roomType}
                    onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Max Students</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={roomForm.maxGuests}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, maxGuests: Number(e.target.value) || 1 })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>1 Student Rent (₹/mo)</label>
                  <input
                    type="number"
                    min="0"
                    value={roomForm.price1}
                    onChange={(e) => setRoomForm({ ...roomForm, price1: e.target.value })}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>2 Students Rent (₹/mo)</label>
                  <input
                    type="number"
                    min="0"
                    value={roomForm.price2}
                    onChange={(e) => setRoomForm({ ...roomForm, price2: e.target.value })}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Facilities (comma separated)</label>
                <input
                  value={roomForm.facilitiesText}
                  onChange={(e) => setRoomForm({ ...roomForm, facilitiesText: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Room Image URL</label>
                <input
                  value={roomForm.imageUrl}
                  onChange={(e) => setRoomForm({ ...roomForm, imageUrl: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Short Description</label>
                <textarea
                  rows={2}
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoomModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                Save Room
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteTarget && (
        <ConfirmDeleteModal
          title="Delete Item?"
          message={`Kya aap “${deleteTarget.label}” ko permanently remove karna chahte hain?`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
