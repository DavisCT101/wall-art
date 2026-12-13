import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Clock,
  Frame,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ROOMS_DATA } from '../data/roomsData';
import { VENDOR_PARTNERS } from '../data/vendorsData';
import { ClockStyle, RoomId } from '../types/gallery';
import { DecorativeClock } from './DecorativeClock';

interface MarketplaceSectionsProps {
  onLoadArrangement: (roomId: RoomId, arrangementId: string) => void;
  onPreviewClockStyle: (style: ClockStyle) => void;
  onOpenVendorModal: (vendorId?: string) => void;
}

const SIGNATURE_SHOWCASES: Array<{
  roomId: RoomId;
  arrangementId: string;
  title: string;
  tag: string;
  image: string;
  desc: string;
}> = [
  {
    roomId: 'bedroom',
    arrangementId: 'bedroom-5panel',
    title: '5-Panel Split Bedroom Mural',
    tag: 'Split Canvas · 5 Panels',
    image: '/rooms/bedroom-5panel.jpg',
    desc: 'Continuous panoramic split across five staggered panels framed between bedside lamps.',
  },
  {
    roomId: 'living',
    arrangementId: 'living-wide-triptych',
    title: 'Wide-Center Architectural Trio',
    tag: '3 Frames · Living Room',
    image: '/rooms/living-wide-triptych.jpg',
    desc: 'Statement wide centerpiece flanked by tall portrait frames above sectional sofas.',
  },
  {
    roomId: 'entryway',
    arrangementId: 'entryway-11piece',
    title: '11-Piece Hero Entryway Cluster',
    tag: '11 Frames · Gallery Wall',
    image: '/rooms/entryway-11piece.jpg',
    desc: 'Focal center print anchored by ten balanced portrait cards for unforgettable foyers.',
  },
  {
    roomId: 'study',
    arrangementId: 'study-diamond-mosaic',
    title: '16-Piece Diamond Desk Mosaic',
    tag: '16 Prints · Study Area',
    image: '/rooms/study-diamond-mosaic.jpg',
    desc: 'Stepped vertical diamond matrix tailored for automotive, anime, or cinema prints.',
  },
  {
    roomId: 'staircase',
    arrangementId: 'staircase-3panel',
    title: 'Ascending Staircase Trio',
    tag: '3 Tall Frames · Staircase',
    image: '/rooms/staircase-3panel.jpg',
    desc: 'Perspective-aligned tall vertical frames stepping smoothly up your stair railing.',
  },
  {
    roomId: 'dining',
    arrangementId: 'dining-3step-bar',
    title: 'Stepped Dining Bar Trio',
    tag: '3 Frames · Dining Area',
    image: '/rooms/dining-3step-bar.jpg',
    desc: 'Ascending gallery trio bringing crisp contrast above dining counters and bars.',
  },
];

const FAQS = [
  {
    q: 'How accurate are the frame sizes shown in each room?',
    a: 'Every room arrangement maps directly to real architectural wall-to-furniture proportions—whether a 3-piece headboard triptych, 5-panel split mural, or 11-piece foyer cluster—so spacing and scale match real installation templates.',
  },
  {
    q: 'Can I upload my own graduation, wedding, or family photos?',
    a: 'Yes! Click "Upload Your Own Photo" in the visualizer controls to test one or multiple personal photos inside any frame or split across a 5-panel canvas. Our local framers also inspect print resolution before printing.',
  },
  {
    q: 'How do the decorative wall clocks integrate into the arrangements?',
    a: 'Select any Clock theme or click "Next Arrangement" in any room to preview a silent-sweep Modern Minimalist, 3D Acrylic, or Oversized Luxury Roman timepiece centered between matching art frames.',
  },
  {
    q: 'What is included when I order a set from a local picture maker?',
    a: 'Orders include archival 310gsm museum-grade printing, kiln-dried hardwood or anodized aluminum frames, UV anti-glare glazing (or stretched canvas wraps), hanging hardware, and a 1:1 kraft paper mounting guide.',
  },
];

export const MarketplaceSections: React.FC<MarketplaceSectionsProps> = ({
  onLoadArrangement,
  onPreviewClockStyle,
  onOpenVendorModal,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#faf9f6] text-neutral-900">
      {/* 1. SIGNATURE ARRANGEMENTS SHOWCASE */}
      <section id="arrangements" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Architectural Layouts
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 mt-2">
              Real Room Arrangements, Mapped to Scale
            </h2>
            <p className="text-neutral-600 mt-2 max-w-2xl text-sm sm:text-base">
              Click any real-world layout below to load it directly into the live visualizer above and test your favorite artwork or uploaded photos inside its exact frames.
            </p>
          </div>
          <span className="text-xs font-medium text-neutral-500 bg-neutral-200/70 px-3.5 py-1.5 rounded-full self-start md:self-auto">
            {ROOMS_DATA.reduce((acc, r) => acc + r.arrangements.length, 0)} Ready-to-Hang Presets
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SIGNATURE_SHOWCASES.map((item) => (
            <button
              key={item.arrangementId}
              type="button"
              onClick={() => {
                onLoadArrangement(item.roomId, item.arrangementId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-left rounded-2xl bg-white border border-neutral-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-neutral-950/80 text-white backdrop-blur">
                  {item.tag}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-lg text-neutral-950 group-hover:text-amber-700 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{item.desc}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-950 mt-4 group-hover:gap-2.5 transition-all">
                  Preview in Visualizer <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. DECORATIVE WALL CLOCKS & HOROLOGY SHOWCASE */}
      <section id="clocks" className="bg-neutral-950 text-white py-20 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                Statement Timepieces
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mt-2">
                Decorative Wall Clocks Integrated into Your Gallery
              </h2>
              <p className="text-neutral-400 mt-2 max-w-2xl text-sm sm:text-base">
                Every clock renders with live sweep movement and realistic wall shadows. Preview any style flanked by matching framed art in your active room.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {(
              [
                {
                  style: 'minimalist' as ClockStyle,
                  title: 'Modern Minimalist Clock',
                  spec: 'Silent Quartz · 50cm Anodized Ring',
                  desc: 'Clean architectural baton markers and anti-glare mineral dial built for bedrooms, studies, and Scandinavian living rooms.',
                  price: '$110',
                },
                {
                  style: 'acrylic-3d' as ClockStyle,
                  title: '3D Dimensional Acrylic Clock',
                  spec: 'Laser-Cut Mirror Acrylic · 70cm Span',
                  desc: 'Floating cardinal numerals that cast natural wall depth across concrete, plaster, and hallway feature walls.',
                  price: '$95',
                },
                {
                  style: 'oversized-luxury' as ClockStyle,
                  title: 'Oversized Luxury Brass Clock',
                  spec: 'Brushed Champagne Gold · 85cm Centerpiece',
                  desc: 'Open Roman numeral skeleton ring crafted to anchor dark charcoal living rooms and grand dining areas.',
                  price: '$165',
                },
              ] as const
            ).map((clock) => (
              <div
                key={clock.style}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col justify-between hover:border-amber-400/40 transition"
              >
                <div>
                  <div className="h-48 rounded-xl bg-gradient-to-b from-neutral-900 to-neutral-950 border border-white/10 flex items-center justify-center p-5 mb-5">
                    <DecorativeClock
                      styleVariant={clock.style}
                      isDarkWall={true}
                      className="w-36 h-36"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-white">{clock.title}</h3>
                    <span className="text-sm font-semibold text-amber-300">{clock.price}</span>
                  </div>
                  <p className="text-xs text-amber-400/90 mt-1">{clock.spec}</p>
                  <p className="text-sm text-neutral-400 mt-2.5 leading-relaxed">{clock.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onPreviewClockStyle(clock.style);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-neutral-950 text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  Preview in Active Room
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            Studio to Wall Workflow
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 mt-2">
            From Live Visualization to Custom Framing in 3 Steps
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Layers,
              title: 'Select Room, Layout & Wall Mood',
              desc: 'Pick your exact space, cycle through true-to-scale arrangements, and sync wall lighting from moody charcoal to crisp gallery white.',
            },
            {
              step: '02',
              icon: Sparkles,
              title: 'Curate Pop Art, Clocks or Personal Photos',
              desc: 'Choose movies, anime, football legends, luxury clocks, search millions of images live, or upload your own wedding & graduation photos.',
            },
            {
              step: '03',
              icon: Truck,
              title: 'Print, Frame & Install Locally',
              desc: 'Send your exact frame blueprint to a verified local print and framing studio for 48-hour museum-grade production and delivery.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl bg-white p-7 border border-neutral-200/80 shadow-sm"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-neutral-950 text-amber-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-2xl font-serif font-semibold text-neutral-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-neutral-950">{item.title}</h3>
                <p className="text-sm text-neutral-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. VERIFIED LOCAL PRINT & FRAMING VENDORS */}
      <section id="vendors" className="bg-neutral-100 py-20 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                Marketplace Partners
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 mt-2">
                Verified Local Print & Picture Makers
              </h2>
              <p className="text-neutral-600 mt-2 max-w-2xl text-sm sm:text-base">
                Every partnered atelier uses archival pigment inks, precision mitered frames, and includes a 1:1 wall hanging template.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Print-Quality Checked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-600" /> 100-Year Color Guarantee
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {VENDOR_PARTNERS.map((vendor) => (
              <div
                key={vendor.id}
                className="rounded-2xl bg-white border border-neutral-200 p-6 flex flex-col justify-between shadow-sm hover:shadow-lg transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-900">
                      {vendor.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {vendor.rating} ({vendor.reviewCount})
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-950">{vendor.name}</h3>
                  <p className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    {vendor.city}
                  </p>

                  <div className="mt-4 pt-4 border-t border-neutral-100 space-y-2">
                    {vendor.specialties.map((spec) => (
                      <p key={spec} className="text-xs text-neutral-700 flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {spec}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-neutral-500">Sets starting at</p>
                    <p className="text-base font-bold text-neutral-950">${vendor.startingPriceUsd}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenVendorModal(vendor.id)}
                    className="px-4 py-2 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-amber-500 hover:text-neutral-950 transition cursor-pointer"
                  >
                    Connect & Quote
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Installed Homes
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-950">
              Loved by Collectors, Interior Stylists & Families
            </h2>
            <div className="space-y-4 pt-2">
              {[
                {
                  quote:
                    'Previewing the 5-panel Scarface layout on dark charcoal walls convinced me immediately. The local framer delivered exact spaced panels within 48 hours.',
                  author: 'Marcus K. · Living Room 5-Panel Mural',
                },
                {
                  quote:
                    'Uploaded our wedding photos into the 11-piece entryway cluster and matched it with a brushed gold clock. Zero guesswork before printing.',
                  author: 'Elena & David M. · Entryway Gallery Cluster',
                },
              ].map((t, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm"
                >
                  <div className="flex gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">“{t.quote}”</p>
                  <p className="text-xs font-semibold text-neutral-950 mt-3">{t.author}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-xl font-semibold text-neutral-950 mb-4 flex items-center gap-2">
              <Frame className="w-5 h-5 text-amber-700" />
              Frequently Asked Questions
            </h3>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-neutral-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-medium text-sm sm:text-base text-neutral-950 hover:bg-neutral-50 transition cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
