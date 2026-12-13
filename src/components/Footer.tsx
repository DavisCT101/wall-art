import React, { useState } from 'react';
import { Check, Frame, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { ROOMS_DATA } from '../data/roomsData';
import { RoomId } from '../types/gallery';

interface FooterProps {
  onSelectRoom: (roomId: RoomId) => void;
  onSelectTheme: (themeId: string) => void;
  onOpenOrderModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectRoom,
  onSelectTheme,
  onOpenOrderModal,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-white/10">
      {/* Pre-Footer Conversion Banner */}
      <div className="border-b border-white/10 bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Ready to Transform Your Walls?
            </p>
            <h3 className="text-2xl sm:text-3xl font-semibold text-white mt-1.5">
              Lock In Your Room Design & Print Locally
            </h3>
            <p className="text-sm text-neutral-400 mt-1">
              Get matched with top-rated print & framing artisans for museum-grade results in 48 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenOrderModal();
            }}
            className="px-6 py-3 rounded-xl bg-amber-400 text-neutral-950 font-semibold text-sm hover:bg-amber-300 transition shadow-lg shadow-amber-400/15 shrink-0 cursor-pointer"
          >
            Order This Set (Print & Frame)
          </button>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-neutral-950 flex items-center justify-center">
              <Frame className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-lg block leading-none">
                WallCraft Studio
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-amber-400">
                Art · Clocks · Framing
              </span>
            </div>
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Interactive room visualization and custom print-and-frame marketplace connecting collectors and homeowners with master local framers.
          </p>
          <div className="space-y-1.5 text-xs text-neutral-400 pt-1">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              412 Atelier Row, Design District
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              +1 (555) 284-9104
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              concierge@wallcraftstudio.com
            </p>
          </div>
        </div>

        {/* Rooms */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
            Room Spaces
          </h4>
          <ul className="space-y-2 text-sm">
            {ROOMS_DATA.map((room) => (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoom(room.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-neutral-400 hover:text-amber-300 transition cursor-pointer"
                >
                  {room.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Popular Themes */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
            Popular Collections
          </h4>
          <ul className="space-y-2 text-sm">
            {[
              { id: 'peaky-blinders', label: 'Peaky Blinders Noir' },
              { id: 'breaking-bad', label: 'Breaking Bad Series' },
              { id: 'scarface', label: 'Scarface 5-Panel Sets' },
              { id: 'black-clover', label: 'Black Clover Anime' },
              { id: 'football-legends', label: 'Football Legends' },
              { id: 'clocks-oversized-luxury', label: 'Oversized Luxury Clocks' },
              { id: 'architecture-paris', label: 'Paris & Landmarks' },
            ].map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTheme(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-neutral-400 hover:text-amber-300 transition cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
            Gallery Drop Alerts
          </h4>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Receive new limited-run triptych templates, clock finishes, and seasonal framing discounts.
          </p>
          {subscribed ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              Subscribed! Watch your inbox for new gallery drops.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 text-neutral-950 font-semibold text-xs hover:bg-amber-300 transition shrink-0 cursor-pointer"
              >
                Join
              </button>
            </form>
          )}
          <div className="pt-2 flex items-center gap-3 text-xs text-neutral-500">
            <span className="inline-flex items-center gap-1.5 text-neutral-400">
              <Instagram className="w-3.5 h-3.5 text-amber-400" />
              @wallcraftstudio
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} WallCraft Studio. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#arrangements" className="hover:text-neutral-300 transition">
              Arrangements
            </a>
            <a href="#clocks" className="hover:text-neutral-300 transition">
              Wall Clocks
            </a>
            <a href="#vendors" className="hover:text-neutral-300 transition">
              Local Framers
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
