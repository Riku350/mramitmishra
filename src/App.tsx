import React, { Component, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Home,
  ScrollText,
  BedDouble,
  IndianRupee,
  Sparkles,
  BookOpen,
  Phone,
  User as UserIcon,
  ShieldCheck,
  LogIn,
  LogOut,
  ArrowRight,
  DoorClosed,
  CalendarCheck,
  UserX,
  PlugZap,
  Share2,
  Users,
  Maximize2,
  CheckCircle2,
  Clock,
  Wrench,
  X,
  MapPin,
  MessageCircle,
  Mail,
  Car,
  Sun,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import { useApp, AppTab, Room, GeneralSettings } from './AppContext';
import { HOSTEL_ASSETS } from './data/hostelRules';
import { WelcomeScreen, StudentLifeStrip } from './components/StudentScenes';
import { RulesView, CleaningScheduleModal } from './components/RulesView';
import { StudyView } from './components/StudyView';
import { AdminPanel } from './components/AdminPanel';

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">Something went wrong</h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function getAppShareLink(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

function buildRoomShareMessage(room: Room, settings: GeneralSettings): string {
  const statusMap: Record<Room['status'], string> = {
    available: 'Available',
    occupied: 'Occupied',
    cleaning: 'Under Cleaning',
  };

  const lines: string[] = [
    `*${settings.lodgeName || 'Student Hostel'}* (${settings.lodgeNameHindi || 'अमित भैया लॉज'})`,
    `Room: *${room.name}* (#${room.roomNumber})`,
    `Type: ${room.roomType}${room.size ? ` · Size: ${room.size}` : ''}`,
    `Capacity: Up to ${room.maxGuests} student${room.maxGuests > 1 ? 's' : ''}`,
    `Status: ${statusMap[room.status] || room.status}`,
  ];

  const rentParts: string[] = [];
  if (room.price1 != null) rentParts.push(`1 Student: ₹${room.price1}/month`);
  if (room.price2 != null) rentParts.push(`2 Students: ₹${room.price2}/month`);
  if (room.price3 != null) rentParts.push(`3 Students: ₹${room.price3}/month`);
  if (room.extraPersonPrice != null) rentParts.push(`Extra: ₹${room.extraPersonPrice}`);

  if (rentParts.length > 0) {
    lines.push(`Rent: ${rentParts.join(' | ')}`);
  }

  if (room.facilities && room.facilities.length > 0) {
    lines.push(`Facilities: ${room.facilities.join(', ')}`);
  }

  if (room.description) {
    lines.push(`Details: ${room.description}`);
  }

  const link = getAppShareLink();
  if (link) {
    lines.push('');
    lines.push(`View room & hostel rules here: ${link}`);
  }

  return lines.join('\n');
}

function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/* =========================== HOME VIEW =========================== */
function HomeView() {
  const { generalSettings, setActiveTab } = useApp();

  const quickInfoCards = [
    {
      title: 'Room',
      subtitle: 'Clean & Comfortable',
      icon: BedDouble,
      tint: 'bg-blue-50 text-blue-600',
      tab: 'rooms' as AppTab,
    },
    {
      title: 'Rent',
      subtitle: 'Simple Monthly Payment',
      icon: IndianRupee,
      tint: 'bg-emerald-50 text-emerald-600',
      tab: 'rent' as AppTab,
    },
    {
      title: 'Study',
      subtitle: 'Peaceful Environment',
      icon: BookOpen,
      tint: 'bg-sky-50 text-sky-600',
      tab: 'study' as AppTab,
    },
    {
      title: 'Safety',
      subtitle: 'Safe Hostel Living',
      icon: ShieldCheck,
      tint: 'bg-teal-50 text-teal-600',
      tab: 'rules' as AppTab,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Clean Welcome Hero */}
      <section className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                {generalSettings.lodgeNameHindi || 'अमित भैया लॉज'} · संचालक अमित मिश्रा
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {generalSettings.introGreeting || 'Welcome to Student Hostel'} 🏠
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                “{generalSettings.introSubtitle || 'Aapka safe, simple aur comfortable stay.'}”
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('rules')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <ScrollText className="w-4 h-4" />
                <span>Read Hostel Rules</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rooms')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <span>View Rooms</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 p-4 sm:p-6 lg:pr-8">
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50/40">
              <img
                src={HOSTEL_ASSETS.welcomeIllustration}
                alt="Student Hostel entrance with students reading and walking"
                className="w-full aspect-video object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quick Information Cards */}
      <section aria-label="Quick hostel overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickInfoCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => setActiveTab(card.tab)}
              className="text-left bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-blue-200 hover:shadow-sm transition-all flex flex-col gap-3.5"
            >
              <div className={`w-11 h-11 rounded-xl ${card.tint} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{card.title}</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{card.subtitle}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Motivation Section: Study • Stay • Grow */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div className="md:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50/40">
              <img
                src={HOSTEL_ASSETS.studyIllustration}
                alt="Student studying book at desk"
                className="w-full aspect-[4/3] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <div className="md:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-blue-700 tracking-wide">
              Study • Stay • Grow
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
              “Aapka focus padhai par, baaki comfort hum sambhalenge.”
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Aaj ka focus — Kal ki success. Shant mahol, simple monthly rent aur saaf-suthra
              student hostel routine taaki aapka har din productive rahe.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('study')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              <span>Open Study Focus Corner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Student Life Lightweight Strip */}
      <StudentLifeStrip />

      {/* Quick Preview of 4 Important Rules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Key Hostel Rules</h2>
            <p className="text-sm text-slate-500">
              Sabhi 17 simple rules dekhne ke liye Hostel Rules page kholein.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 shrink-0"
          >
            <span>All 17 Rules</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <DoorClosed className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 tabular-nums">Gate — 9:00 PM</p>
              <p className="text-xs text-slate-500">Main gate closing time</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 tabular-nums">Rent — 1 to 5</p>
              <p className="text-xs text-slate-500">Max 10 in emergency</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <UserX className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Guests Not Allowed</p>
              <p className="text-xs text-slate-500 tabular-nums">Emergency: ₹100 / day</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <PlugZap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Restricted Devices</p>
              <p className="text-xs text-slate-500">Iron · Water Heater · Heater</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================== ROOMS VIEW WITH ROOM DETAIL & WHATSAPP SHARE =========================== */
function RoomsView() {
  const { rooms, generalSettings, user, signInWithGoogle, createBooking, showToast } = useApp();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    guestName: user?.displayName || '',
    guestPhone: '',
    guestsCount: 1,
    checkInDate: '',
    notes: '',
  });

  const openBooking = (room: Room) => {
    setBookingForm({
      guestName: user?.displayName || '',
      guestPhone: '',
      guestsCount: 1,
      checkInDate: '',
      notes: '',
    });
    setBookingRoom(room);
  };

  const handleCopyShareText = async (room: Room) => {
    const message = buildRoomShareMessage(room, generalSettings);
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(room.id);
      showToast('Room details copied for sharing!', 'success');
      window.setTimeout(() => setCopiedId((curr) => (curr === room.id ? null : curr)), 2200);
    } catch {
      showToast('Copy nahi ho paaya. WhatsApp Share button use karein.', 'info');
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingRoom) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        guestName: bookingForm.guestName,
        guestPhone: bookingForm.guestPhone,
        roomId: bookingRoom.id,
        roomName: `${bookingRoom.name} (#${bookingRoom.roomNumber})`,
        guestsCount: bookingForm.guestsCount,
        checkInDate: bookingForm.checkInDate,
        checkOutDate: '',
        totalAmount: bookingRoom.price1 ?? null,
        status: 'pending',
        notes: bookingForm.notes,
      });
      setBookingRoom(null);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatus = (status: Room['status']) => {
    if (status === 'available') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Available</span>
        </span>
      );
    }
    if (status === 'cleaning') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
          <Wrench className="w-3.5 h-3.5" />
          <span>Cleaning</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Clock className="w-3.5 h-3.5" />
        <span>Occupied</span>
      </span>
    );
  };

  // Fallback general hostel room share when admin hasn't added individual room rows yet
  const hostelRoomOverviewMessage = [
    `*${generalSettings.lodgeName || 'Student Hostel'}* (${generalSettings.lodgeNameHindi || 'अमित भैया लॉज'})`,
    'Clean & comfortable student rooms in a peaceful study environment.',
    generalSettings.startingPrice != null
      ? `Starting Rent: ₹${generalSettings.startingPrice}/month`
      : 'Monthly Rent: Details available on inquiry',
    'Rules: 1 Month Advance Rent · Gate Closing 9:00 PM · Peaceful Study Environment',
    '',
    `Check details here: ${getAppShareLink()}`,
  ].join('\n');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Student Rooms
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Saaf-suthre, peaceful aur comfortable rooms. Kisi bhi room par click karke complete
            Room Detail dekhein ya WhatsApp par share karein.
          </p>
        </div>
      </div>

      {/* Room Cards or Honest Starter Room Detail */}
      {rooms.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <img
                src={HOSTEL_ASSETS.roomPreview}
                alt="Clean student hostel room preview"
                className="w-full h-full min-h-[240px] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-blue-700">Room Detail</p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Clean & Comfortable Student Rooms
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Individual room numbers aur monthly rent Admin Panel se add hote hi yahan live
                  show ho jayenge. Shift hone se pehle 1 month advance rent aur Aadhaar ID proof
                  required hai.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Monthly Rent</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
                    {generalSettings.startingPrice != null
                      ? `From ₹${generalSettings.startingPrice}/mo`
                      : 'Admin dwara update hoga'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Advance</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">1 Month Advance</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Cleaning Items</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">Bring Own Set</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={buildWhatsAppShareUrl(hostelRoomOverviewMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openBooking({
                      id: 'general-room-inquiry',
                      name: 'Student Room Inquiry',
                      roomNumber: 'TBD',
                      roomType: 'Standard Student Room',
                      maxGuests: 2,
                      facilities: ['Bed', 'Fan', 'Light'],
                      status: 'available',
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  <span>Send Room Inquiry</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {rooms.map((room) => {
            const shareUrl = buildWhatsAppShareUrl(buildRoomShareMessage(room, generalSettings));
            return (
              <article
                key={room.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={room.imageUrl || HOSTEL_ASSETS.roomPreview}
                      alt={room.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Room #{room.roomNumber} · {room.roomType}
                        </p>
                        <h2 className="text-lg font-bold text-slate-900 mt-0.5">{room.name}</h2>
                      </div>
                      {renderStatus(room.status)}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        Up to {room.maxGuests} student{room.maxGuests > 1 ? 's' : ''}
                      </span>
                      {room.size && (
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                          {room.size}
                        </span>
                      )}
                    </div>

                    {/* Rent breakdown */}
                    <div className="pt-3 border-t border-slate-100 space-y-1">
                      {room.price1 != null || room.price2 != null ? (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
                          {room.price1 != null && (
                            <p className="font-semibold text-slate-900">
                              1 Student: <span className="text-blue-700">₹{room.price1}</span>
                              <span className="text-xs font-normal text-slate-500">/mo</span>
                            </p>
                          )}
                          {room.price2 != null && (
                            <p className="font-semibold text-slate-900">
                              2 Students: <span className="text-blue-700">₹{room.price2}</span>
                              <span className="text-xs font-normal text-slate-500">/mo</span>
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Monthly rent details admin dwara update ki jayengi.
                        </p>
                      )}
                    </div>

                    {room.facilities && room.facilities.length > 0 && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {room.facilities.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Room Details
                  </button>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share ${room.name} on WhatsApp`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium hover:bg-emerald-100 transition-colors shrink-0"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ROOM DETAIL MODAL SECTION */}
      {selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedRoom(null)}
        >
          <div
            className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-slate-100 shrink-0">
              <img
                src={selectedRoom.imageUrl || HOSTEL_ASSETS.roomPreview}
                alt={selectedRoom.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                aria-label="Close room detail"
                className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:bg-white flex items-center justify-center shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    Room Detail · Room #{selectedRoom.roomNumber} · {selectedRoom.roomType}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">{selectedRoom.name}</h2>
                </div>
                {renderStatus(selectedRoom.status)}
              </div>

              {selectedRoom.description && (
                <p className="text-sm text-slate-600 leading-relaxed">{selectedRoom.description}</p>
              )}

              {/* Specs & Rent Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/80 border border-slate-100 rounded-2xl p-4">
                <div>
                  <p className="text-xs text-slate-500">Capacity</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    Up to {selectedRoom.maxGuests}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Room Size</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedRoom.size || 'Standard'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">1 Student Rent</p>
                  <p className="text-sm font-bold text-blue-700 mt-0.5 tabular-nums">
                    {selectedRoom.price1 != null ? `₹${selectedRoom.price1}/mo` : 'On Inquiry'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">2 Students Rent</p>
                  <p className="text-sm font-bold text-blue-700 mt-0.5 tabular-nums">
                    {selectedRoom.price2 != null ? `₹${selectedRoom.price2}/mo` : 'On Inquiry'}
                  </p>
                </div>
              </div>

              {selectedRoom.facilities && selectedRoom.facilities.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Room Facilities
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedRoom.facilities.join('  ·  ')}
                  </p>
                </div>
              )}

              {/* Essential Shift Reminder */}
              <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-slate-900">Before Shifting Reminder</p>
                <p>
                  1 Month Advance Rent · Aadhaar Card + Student & Guardian Mobile No. · Own Jhadu,
                  Kudadan & Kuda Uthane wala.
                </p>
              </div>
            </div>

            {/* Room Detail Action Bar with Prominent WhatsApp Share Button */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={buildWhatsAppShareUrl(
                    buildRoomShareMessage(selectedRoom, generalSettings)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyShareText(selectedRoom)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  {copiedId === selectedRoom.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const target = selectedRoom;
                  setSelectedRoom(null);
                  openBooking(target);
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Book / Inquire
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOKING INQUIRY MODAL */}
      {bookingRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setBookingRoom(null)}
        >
          <form
            onSubmit={handleBookingSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Room Inquiry</h3>
                <p className="text-xs text-slate-500">{bookingRoom.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingRoom(null)}
                className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {!user && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-900">
                  Inquiry bhejne ke liye Google se Sign In karna zaroori hai.
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student Name
                </label>
                <input
                  required
                  value={bookingForm.guestName}
                  onChange={(e) => setBookingForm({ ...bookingForm, guestName: e.target.value })}
                  placeholder="Apna naam likhein"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    required
                    value={bookingForm.guestPhone}
                    onChange={(e) => setBookingForm({ ...bookingForm, guestPhone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Students
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={bookingRoom.maxGuests || 4}
                    value={bookingForm.guestsCount}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        guestsCount: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Shift Date
                </label>
                <input
                  type="date"
                  value={bookingForm.checkInDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, checkInDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  placeholder="College / coaching ya koi sawaal"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookingRoom(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
              >
                {user ? 'Send Inquiry' : 'Sign In & Send'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* =========================== RENT VIEW =========================== */
function RentView() {
  const { generalSettings, setActiveTab } = useApp();

  const rentPolicies = [
    {
      title: 'Rent Advance',
      value: '1 Month Advance',
      detail: 'Room me shift hone se pehle 1 month ka rent advance me dena hoga.',
      accent: 'text-blue-700',
    },
    {
      title: 'Regular Rent Date',
      value: '1 to 5 Every Month',
      detail: '1 se 5 तारीख तक regular monthly rent dena hai.',
      accent: 'text-emerald-700',
    },
    {
      title: 'Emergency Extension',
      value: 'Maximum 10th Date',
      detail: 'Emergency situation me maximum 10 तारीख tak rent diya ja sakta hai.',
      accent: 'text-blue-700',
    },
    {
      title: 'Vacating Notice',
      value: '1 Month Prior Notice',
      detail: 'Room chhodna ho to 1 month pehle inform karna hoga.',
      accent: 'text-slate-900',
    },
  ];

  const hasAnyPrice =
    generalSettings.defaultPrice1 != null ||
    generalSettings.defaultPrice2 != null ||
    generalSettings.defaultPrice3 != null ||
    generalSettings.startingPrice != null;

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Rent & Payment Guide
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Simple monthly rent dates aur advance rent rules — bina kisi confusion ke.
        </p>
      </div>

      {/* 4 Clear Rent Policy Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {rentPolicies.map((item) => (
          <div
            key={item.title}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <p className="text-xs font-medium text-slate-500">{item.title}</p>
            <p className={`text-lg font-bold tabular-nums ${item.accent}`}>{item.value}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>

      {/* Live Monthly Rent Rates */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Monthly Room Rent</h2>
            <p className="text-xs text-slate-500 mt-0.5">{generalSettings.priceNote}</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('rooms')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 self-start sm:self-auto"
          >
            <span>See Individual Rooms</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {hasAnyPrice ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {generalSettings.defaultPrice1 != null && (
              <div className="border border-slate-200/80 rounded-2xl p-4">
                <p className="text-xs text-slate-500">Single Occupancy</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  ₹{generalSettings.defaultPrice1}
                  <span className="text-xs font-normal text-slate-500"> / month</span>
                </p>
              </div>
            )}
            {generalSettings.defaultPrice2 != null && (
              <div className="border border-slate-200/80 rounded-2xl p-4">
                <p className="text-xs text-slate-500">2-Student Sharing</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  ₹{generalSettings.defaultPrice2}
                  <span className="text-xs font-normal text-slate-500"> / month</span>
                </p>
              </div>
            )}
            {generalSettings.defaultPrice3 != null && (
              <div className="border border-slate-200/80 rounded-2xl p-4">
                <p className="text-xs text-slate-500">3-Student Sharing</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  ₹{generalSettings.defaultPrice3}
                  <span className="text-xs font-normal text-slate-500"> / month</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-600">
            Rent details admin dwara update ki jayengi. Latest rent ke liye owner Amit Mishra se
            contact karein.
          </div>
        )}
      </section>

      {/* Emergency Guest Charge Notice */}
      <section className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Guest Policy</h3>
          <p className="text-sm text-slate-700">
            Guest allowed nahi hai. Emergency situation me{' '}
            <strong className="text-amber-900 tabular-nums">₹100 per person / per day</strong> ka
            charge lagega.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className="px-4 py-2 rounded-xl bg-white border border-amber-200 text-sm font-medium text-amber-900 hover:bg-amber-50 shrink-0 self-start sm:self-auto"
        >
          Read All Rules
        </button>
      </section>
    </div>
  );
}

/* =========================== FACILITIES VIEW =========================== */
function FacilitiesView() {
  const { facilities, parkingSettings, rooftopSettings } = useApp();
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const visibleFacilities = useMemo(() => {
    const enabled = facilities.filter((f) => f.enabled);
    if (enabled.length > 0) return enabled;
    return [
      { id: 'def-1', name: 'Clean Rooms', icon: '🛏️', description: 'Saaf-suthre aur comfortable student rooms', enabled: true },
      { id: 'def-2', name: 'Peaceful Study', icon: '📚', description: 'Padhai ke liye shant aur focused mahol', enabled: true },
      { id: 'def-3', name: 'Regular Water', icon: '💧', description: 'Regular water supply — please save water', enabled: true },
      { id: 'def-4', name: 'Light & Ceiling Fan', icon: '💡', description: 'Bahar jaate waqt light aur fan band rakhein', enabled: true },
      { id: 'def-5', name: 'Cycle & Bike Parking', icon: '🛵', description: 'Safe vehicle parking space inside compound', enabled: true },
      { id: 'def-6', name: 'Safe Gate Timing', icon: '🚪', description: 'Main gate raat 9:00 PM par band hota hai', enabled: true },
    ];
  }, [facilities]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Hostel Facilities
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Daily student life ko simple, safe aur comfortable banane ke liye zaroori suvidhayein.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScheduleOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 self-start sm:self-auto"
        >
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>Bathroom Cleaning Schedule</span>
        </button>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleFacilities.map((fac) => (
          <div
            key={fac.id}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-start gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
          >
            <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-xl shrink-0">
              {fac.icon || '✨'}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{fac.name}</h2>
              {fac.description && (
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{fac.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Parking & Rooftop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <img
            src={parkingSettings.imageUrl || HOSTEL_ASSETS.parkingArea}
            alt="Hostel parking area"
            className="w-full aspect-video object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="p-6 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Car className="w-4 h-4" />
              <span>Parking</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{parkingSettings.headline}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{parkingSettings.capacity}</p>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              {parkingSettings.rules}
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <img
            src={rooftopSettings.imageUrl || HOSTEL_ASSETS.rooftopView}
            alt="Hostel open rooftop"
            className="w-full aspect-video object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="p-6 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Sun className="w-4 h-4" />
              <span>Rooftop Space</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{rooftopSettings.headline}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{rooftopSettings.description}</p>
            {rooftopSettings.features && rooftopSettings.features.length > 0 && (
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                {rooftopSettings.features.join('  ·  ')}
              </p>
            )}
          </div>
        </section>
      </div>

      <CleaningScheduleModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
    </div>
  );
}

/* =========================== CONTACT & GALLERY VIEW =========================== */
function ContactView() {
  const { ownerProfile, contactSettings, locationSettings, gallery } = useApp();
  const [galleryFilter, setGalleryFilter] = useState<string>('all');

  const phone = contactSettings.phone || ownerProfile.phone;
  const whatsapp = (contactSettings.whatsapp || ownerProfile.whatsapp).replace(/[^0-9]/g, '');

  const galleryItems = useMemo(() => {
    if (gallery.length > 0) return gallery;
    return [
      { id: 'g-1', title: 'Hostel Building', category: 'lodge' as const, imageUrl: HOSTEL_ASSETS.lodgeExterior },
      { id: 'g-2', title: 'Clean Student Room', category: 'rooms' as const, imageUrl: HOSTEL_ASSETS.roomPreview },
      { id: 'g-3', title: 'Parking Area', category: 'parking' as const, imageUrl: HOSTEL_ASSETS.parkingArea },
      { id: 'g-4', title: 'Open Rooftop', category: 'rooftop' as const, imageUrl: HOSTEL_ASSETS.rooftopView },
    ];
  }, [gallery]);

  const filteredGallery =
    galleryFilter === 'all'
      ? galleryItems
      : galleryItems.filter((g) => g.category === galleryFilter);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Contact & Location
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Room availability, visit timing ya admission inquiry ke liye seedha sampark karein.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Owner Card */}
        <section className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 font-bold text-xl flex items-center justify-center shrink-0">
              {ownerProfile.name.slice(0, 1)}
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-700">{ownerProfile.role}</p>
              <h2 className="text-xl font-bold text-slate-900">{ownerProfile.name}</h2>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{ownerProfile.about}</p>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            {phone || whatsapp || contactSettings.email ? (
              <div className="flex flex-wrap gap-2.5">
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call {phone}</span>
                  </a>
                )}
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {contactSettings.email && (
                  <a
                    href={`mailto:${contactSettings.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{contactSettings.email}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Contact details jald update hongi. ({contactSettings.otherInfo})
              </p>
            )}
          </div>
        </section>

        {/* Location Card */}
        <section className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
              <MapPin className="w-4 h-4" />
              <span>Hostel Address</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">AMIT BHAIYA LAWAJ · Student Hostel</h2>
            {locationSettings.address || locationSettings.city ? (
              <div className="text-sm text-slate-600 space-y-1">
                {locationSettings.address && <p>{locationSettings.address}</p>}
                {locationSettings.landmark && <p>Landmark: {locationSettings.landmark}</p>}
                {locationSettings.city && <p>{locationSettings.city}</p>}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Exact address aur Google Maps location Admin Panel se update hogi.
              </p>
            )}
          </div>

          {locationSettings.googleMapsUrl && (
            <div className="pt-2">
              <a
                href={locationSettings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </section>
      </div>

      {/* Photo Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Hostel Photos</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'lodge', label: 'Building' },
              { id: 'rooms', label: 'Rooms' },
              { id: 'parking', label: 'Parking' },
              { id: 'rooftop', label: 'Rooftop' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGalleryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  galleryFilter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <figure
              key={item.id}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full aspect-[4/3] object-cover"
                referrerPolicy="no-referrer"
              />
              <figcaption className="px-4 py-3 text-sm font-medium text-slate-800">
                {item.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

/* =========================== PROFILE / ACCOUNT VIEW =========================== */
function ProfileView() {
  const { user, isAdmin, bookings, signInWithGoogle, logout, setActiveTab } = useApp();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Student Profile & Menu
        </h1>
        <p className="text-sm text-slate-600">
          Account status, room inquiries aur quick hostel links.
        </p>
      </div>

      {/* Account Card */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {user ? (
          <>
            <div className="flex items-center gap-3.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 font-bold flex items-center justify-center">
                  {(user.displayName || 'S').slice(0, 1)}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-base font-bold text-slate-900 truncate">
                  {user.displayName || 'Hostel Student'}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user.email} {isAdmin ? '· Hostel Admin' : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                  Open Admin Panel
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h2 className="text-base font-bold text-slate-900">Sign In with Google</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Room inquiry bhejne ya Admin Panel access karne ke liye login karein.
              </p>
            </div>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 self-start sm:self-auto"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          </>
        )}
      </section>

      {/* Quick Mobile Links */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { tab: 'rent' as AppTab, label: 'Rent & Payment', desc: '1–5 regular rent date', icon: IndianRupee },
          { tab: 'facilities' as AppTab, label: 'Facilities', desc: 'Parking, rooftop & more', icon: Sparkles },
          { tab: 'contact' as AppTab, label: 'Contact & Photos', desc: 'Amit Mishra & location', icon: Phone },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => setActiveTab(item.tab)}
              className="text-left bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-blue-200 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* User's Own Inquiries */}
      {user && (
        <section className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">My Room Inquiries</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">Abhi aapne koi room inquiry nahi bheji hai.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{b.roomName}</p>
                    <p className="text-xs text-slate-500">
                      Shifting: {b.checkInDate || 'Flexible'} · Students: {b.guestsCount}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 capitalize">
                    {b.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/* =========================== MAIN APP SHELL =========================== */
function HostelAppShell() {
  const {
    user,
    isAdmin,
    showIntro,
    setShowIntro,
    activeTab,
    setActiveTab,
    generalSettings,
    toast,
    signInWithGoogle,
    logout,
  } = useApp();

  const desktopNav: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'rules', label: 'Hostel Rules', icon: ScrollText },
    { id: 'rooms', label: 'Rooms', icon: BedDouble },
    { id: 'rent', label: 'Rent', icon: IndianRupee },
    { id: 'facilities', label: 'Facilities', icon: Sparkles },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  const mobileNav: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'rules', label: 'Rules', icon: ScrollText },
    { id: 'rooms', label: 'Rooms', icon: BedDouble },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:flex-row">
      {/* Clean White Welcome Screen (re-appears on every fresh load, NO Skip button) */}
      <AnimatePresence>
        {showIntro && (
          <WelcomeScreen
            greeting={generalSettings.introGreeting}
            subtitle={generalSettings.introSubtitle}
            onFinish={() => setShowIntro(false)}
          />
        )}
      </AnimatePresence>

      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="px-6 py-5 border-b border-slate-100">
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="text-left block w-full"
          >
            <span className="text-base font-bold text-slate-900 tracking-tight block">
              Student Hostel 🏠
            </span>
            <span className="text-xs text-slate-500 block mt-0.5">
              {generalSettings.lodgeNameHindi || 'अमित भैया लॉज'}
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3.5 py-4 space-y-1 overflow-y-auto">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {isAdmin && (
            <div className="pt-3 mt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleSelectTab('admin')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'admin'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <ShieldCheck
                  className={`w-4 h-4 ${activeTab === 'admin' ? 'text-emerald-600' : 'text-slate-400'}`}
                />
                <span>Admin Panel</span>
              </button>
            </div>
          )}
        </nav>

        {/* Sidebar Auth Footer */}
        <div className="p-4 border-t border-slate-100">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleSelectTab('profile')}
                className="flex items-center gap-2.5 min-w-0 text-left"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                  {(user.displayName || 'S').slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user.displayName || 'Student'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {isAdmin ? 'Admin' : 'Student Account'}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <LogIn className="w-4 h-4 text-blue-600" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleSelectTab('home')}
          className="text-left"
        >
          <span className="text-base font-bold text-slate-900 tracking-tight">
            Student Hostel 🏠
          </span>
        </button>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleSelectTab('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                activeTab === 'admin'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSelectTab('contact')}
            className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 flex items-center justify-center"
            aria-label="Contact Hostel"
          >
            <Phone className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          {activeTab === 'home' && <HomeView />}
          {activeTab === 'rules' && <RulesView />}
          {activeTab === 'rooms' && <RoomsView />}
          {activeTab === 'rent' && <RentView />}
          {activeTab === 'facilities' && <FacilitiesView />}
          {activeTab === 'study' && <StudyView />}
          {activeTab === 'contact' && <ContactView />}
          {activeTab === 'profile' && <ProfileView />}
          {activeTab === 'admin' && <AdminPanel />}
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200/90 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`min-h-[56px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-blue-600 font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* GLOBAL LIGHTWEIGHT TOAST */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-2xl border shadow-md text-sm font-medium bg-white flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'border-amber-300 text-amber-900'
                : toast.type === 'info'
                  ? 'border-blue-200 text-slate-800'
                  : 'border-emerald-200 text-emerald-900'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                toast.type === 'error'
                  ? 'text-amber-600'
                  : toast.type === 'info'
                    ? 'text-blue-600'
                    : 'text-emerald-600'
              }`}
            />
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HostelAppShell />
    </ErrorBoundary>
  );
}
