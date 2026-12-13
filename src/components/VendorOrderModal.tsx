import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Frame,
  MapPin,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { QuoteOrderPayload, VendorPartner } from '../types/gallery';
import { VENDOR_PARTNERS } from '../data/vendorsData';

interface VendorOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: QuoteOrderPayload;
  previewImages: string[];
}

export const VendorOrderModal: React.FC<VendorOrderModalProps> = ({
  isOpen,
  onClose,
  payload,
  previewImages,
}) => {
  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    payload.vendorId || VENDOR_PARTNERS[0].id
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [wallWidthCm, setWallWidthCm] = useState('240');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const selectedVendor: VendorPartner =
    VENDOR_PARTNERS.find((v) => v.id === selectedVendorId) || VENDOR_PARTNERS[0];

  const estimatedTotal =
    selectedVendor.startingPriceUsd +
    Math.max(0, payload.frameCount - 1) * 34 +
    (payload.hasClock ? 65 : 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Order or Connect with a Local Framer"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-950 text-white border border-white/15 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-neutral-950/95 backdrop-blur border-b border-white/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-amber-400 font-semibold">
              {payload.mode === 'order' ? 'Direct Print & Frame Order' : 'Local Picture Maker Match'}
            </p>
            <h3 className="text-lg font-semibold tracking-tight">
              {payload.mode === 'order'
                ? 'Order Your Custom Wall Set'
                : 'Connect with a Local Framing Studio'}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center ring-1 ring-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h4 className="text-xl font-semibold">
                {payload.mode === 'order'
                  ? 'Order Brief Sent to Your Framer'
                  : 'Quote Request Dispatched'}
              </h4>
              <p className="text-sm text-neutral-300 leading-relaxed">
                <span className="font-medium text-white">{selectedVendor.name}</span> received your{' '}
                <span className="text-amber-300">{payload.arrangementName}</span> configuration for your{' '}
                {payload.roomName}. Expect a high-res print proof within 2 hours.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-left text-xs text-neutral-300 space-y-1 max-w-md mx-auto">
              <p>
                <span className="text-neutral-400">Reference ID:</span>{' '}
                <span className="font-mono text-white">WC-{Math.floor(100000 + Math.random() * 900000)}</span>
              </p>
              <p>
                <span className="text-neutral-400">Estimated Set Total:</span>{' '}
                <span className="text-white font-semibold">${estimatedTotal}</span> ({selectedVendor.turnaround})
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="px-6 py-2.5 rounded-xl bg-amber-400 text-neutral-950 font-semibold text-sm hover:bg-amber-300 transition cursor-pointer"
            >
              Back to Visualizer
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Configuration Summary Card */}
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Live Visualizer Snapshot
                </span>
                <span className="text-xs font-semibold text-amber-300">
                  Est. ${estimatedTotal} USD
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <p className="text-neutral-400">Room & Mood</p>
                  <p className="font-medium text-white mt-0.5">{payload.roomName}</p>
                  <p className="text-[11px] text-neutral-400">{payload.wallMoodName}</p>
                </div>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <p className="text-neutral-400 flex items-center gap-1">
                    <Frame className="w-3 h-3" /> Layout & Finish
                  </p>
                  <p className="font-medium text-white mt-0.5">{payload.frameCount} Frames</p>
                  <p className="text-[11px] text-neutral-400 capitalize">
                    {payload.frameFinish.replace('-', ' ')}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 col-span-2 sm:col-span-1">
                  <p className="text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Artwork / Clock
                  </p>
                  <p className="font-medium text-white mt-0.5 truncate">{payload.themeName}</p>
                  <p className="text-[11px] text-neutral-400">
                    {payload.hasClock
                      ? `Includes ${payload.clockStyle?.replace('-', ' ')} clock`
                      : payload.hasCustomUploads
                      ? 'Includes personal uploads'
                      : 'Archival museum print'}
                  </p>
                </div>
              </div>

              {previewImages.length > 0 && (
                <div className="flex items-center gap-2 pt-1 overflow-x-auto">
                  {previewImages.slice(0, 6).map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Selected frame ${i + 1}`}
                      className="w-11 h-14 object-cover rounded-md ring-1 ring-white/20 shrink-0"
                    />
                  ))}
                  {previewImages.length > 6 && (
                    <span className="text-xs text-neutral-400 px-2">
                      +{previewImages.length - 6} more
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Select Local Framer */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Choose a Verified Local Print & Frame Partner
              </label>
              <div className="grid gap-2.5">
                {VENDOR_PARTNERS.map((vendor) => {
                  const active = vendor.id === selectedVendorId;
                  return (
                    <button
                      key={vendor.id}
                      type="button"
                      onClick={() => setSelectedVendorId(vendor.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-amber-400/10 border-amber-400/60 ring-1 ring-amber-400/30'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">{vendor.name}</p>
                          <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-amber-400" />
                            {vendor.city} · {vendor.turnaround}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {vendor.rating} ({vendor.reviewCount})
                          </span>
                          <p className="text-[11px] text-neutral-400">From ${vendor.startingPriceUsd}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact & Sizing Details */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-400 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">Email or WhatsApp</label>
                <input
                  type="text"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">Wall Width (cm)</label>
                <input
                  type="number"
                  min={60}
                  max={800}
                  value={wallWidthCm}
                  onChange={(e) => setWallWidthCm(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Framing / Glass / Installation Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Non-reflective museum glass, include laser hanging template..."
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2.5 rounded-xl text-sm text-neutral-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-400 text-neutral-950 font-semibold text-sm hover:bg-amber-300 transition shadow-lg shadow-amber-400/20 cursor-pointer"
              >
                {payload.mode === 'order'
                  ? `Place Print & Frame Order ($${estimatedTotal})`
                  : `Send Quote Request to ${selectedVendor.name.split(' ')[0]}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
