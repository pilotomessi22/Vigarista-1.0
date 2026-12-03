import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { OrderItem } from '../types';

interface RioHomeViewProps {
  userName?: string;
  orders: {
    order1: OrderItem;
    order2: OrderItem;
    order3: OrderItem;
    order4: OrderItem;
  };
  activeOrderSlot: '1' | '2' | '3' | '4' | string;
  onSelectSlot: (slot: '1' | '2' | '3' | '4') => void;
  onOpenOrder: (slot: '1' | '2' | '3' | '4') => void;
  onOpenQuentro: () => void;
  onOpenQuentroV2: () => void;
  onOpenSafari: () => void;
  onOpenAnalysis?: () => void;
  onOpenMobileMenu?: () => void;
}

const VIGARISTA_LETTERS = 'VIGARISTA'.split('');
const QUENTRO_LETTERS = 'Quentro'.split('');

const FLOATING_MOTES = [
  { left: '12%', bottom: '18%', size: 3, dur: '7.2s', delay: '0s', drift: '14px' },
  { left: '28%', bottom: '10%', size: 2, dur: '8.4s', delay: '1.3s', drift: '-10px' },
  { left: '46%', bottom: '22%', size: 2.5, dur: '6.8s', delay: '2.1s', drift: '18px' },
  { left: '66%', bottom: '12%', size: 3, dur: '7.9s', delay: '0.7s', drift: '-16px' },
  { left: '84%', bottom: '24%', size: 2, dur: '8.8s', delay: '1.9s', drift: '10px' },
  { left: '20%', bottom: '45%', size: 2, dur: '9.1s', delay: '3.2s', drift: '-12px' },
  { left: '76%', bottom: '42%', size: 2.5, dur: '7.5s', delay: '2.6s', drift: '12px' },
];

const CARD_VISUAL_SIGNATURES = [
  {
    code: '01',
    accentFrom: 'from-[#ff1e38]/20',
    accentBorder: 'border-[#ff2843]/25 hover:border-[#ff2843]/65',
    glowColor: 'rgba(255, 30, 56, 0.22)',
    barStops: ['#ff4d63', '#dc2626'],
    patternType: 'diagonal' as const,
  },
  {
    code: '02',
    accentFrom: 'from-[#e11d48]/20',
    accentBorder: 'border-[#f43f5e]/25 hover:border-[#f43f5e]/65',
    glowColor: 'rgba(244, 63, 94, 0.22)',
    barStops: ['#fb7185', '#be123c'],
    patternType: 'vertical' as const,
  },
  {
    code: '03',
    accentFrom: 'from-[#ef4444]/20',
    accentBorder: 'border-[#ef4444]/25 hover:border-[#ef4444]/65',
    glowColor: 'rgba(239, 68, 68, 0.24)',
    barStops: ['#ff5a5f', '#b91c1c'],
    patternType: 'grid' as const,
  },
  {
    code: '04',
    accentFrom: 'from-[#ff2e4c]/20',
    accentBorder: 'border-[#ff3352]/25 hover:border-[#ff3352]/65',
    glowColor: 'rgba(255, 51, 82, 0.22)',
    barStops: ['#ff6b81', '#991b1b'],
    patternType: 'pulse' as const,
  },
];

const TicketStubSvg: React.FC<{
  index: number;
  code: string;
  stops: [string, string];
  patternType: 'diagonal' | 'vertical' | 'grid' | 'pulse';
}> = ({ index, code, stops, patternType }) => {
  const gradId = `tm-stub-grad-${index}`;
  return (
    <svg
      viewBox="0 0 48 48"
      className="w-11 h-11 shrink-0 drop-shadow-[0_4px_12px_rgba(255,28,56,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="100%" stopColor={stops[1]} />
        </linearGradient>
      </defs>

      {/* Outer ticket stub contour with dual side notches */}
      <path
        d="M9 11C9 9.34315 10.3431 8 12 8H36C37.6569 8 39 9.34315 39 11V19.2C37.2327 19.6442 35.92 21.2446 35.92 23.15C35.92 25.0554 37.2327 26.6558 39 27.1V37C39 38.6569 37.6569 40 36 40H12C10.3431 40 9 38.6569 9 37V27.1C10.7673 26.6558 12.08 25.0554 12.08 23.15C12.08 21.2446 10.7673 19.6442 9 19.2V11Z"
        fill="#0b0b0f"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
      />

      {/* Inner dashed perforation */}
      <line
        x1="13.5"
        y1="23.15"
        x2="34.5"
        y2="23.15"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth="1"
        strokeDasharray="2.2 2.2"
      />

      {/* Distinct geometric motif per ticket slot */}
      {patternType === 'diagonal' && (
        <path
          d="M15 13.5L19.5 18M21 13.5L25.5 18M27 13.5L31.5 18"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}
      {patternType === 'vertical' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
          <line x1="16" y1="13" x2="16" y2="18.5" />
          <line x1="20" y1="13" x2="20" y2="18.5" />
          <line x1="24" y1="13" x2="24" y2="18.5" />
          <line x1="28" y1="13" x2="28" y2="18.5" />
          <line x1="32" y1="13" x2="32" y2="18.5" />
        </g>
      )}
      {patternType === 'grid' && (
        <g stroke={`url(#${gradId})`} strokeWidth="1.4" opacity="0.85">
          <rect x="15.5" y="13" width="5" height="5" rx="1" fill="none" />
          <rect x="23.5" y="13" width="8.5" height="5" rx="1" fill="none" />
        </g>
      )}
      {patternType === 'pulse' && (
        <path
          d="M14.5 16H18.5L21 13L24 18.5L26.8 14.8L28.5 16H33.5"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
      )}

      {/* Slot serial numeral inside lower stub half */}
      <text
        x="24"
        y="33.8"
        textAnchor="middle"
        fill="#f4f4f5"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="monospace"
        letterSpacing="0.8"
      >
        {code}
      </text>
    </svg>
  );
};

const QuentroWalletSvg: React.FC = () => (
  <svg
    viewBox="0 0 56 56"
    className="w-13 h-13 shrink-0 drop-shadow-[0_0_16px_rgba(0,229,187,0.4)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="quentro-shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00e5bb" />
        <stop offset="55%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#06b6d4" />
      </linearGradient>
      <linearGradient id="quentro-inner-fill" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(0, 229, 187, 0.22)" />
        <stop offset="100%" stopColor="rgba(6, 182, 212, 0.08)" />
      </linearGradient>
    </defs>

    {/* Outer geometric frame */}
    <rect
      x="4"
      y="4"
      width="48"
      height="48"
      rx="15"
      fill="url(#quentro-inner-fill)"
      stroke="url(#quentro-shield-grad)"
      strokeWidth="1.5"
    />

    {/* Subtle inner orbital arc */}
    <path
      d="M28 13.5C36.0081 13.5 42.5 19.9919 42.5 28C42.5 31.1486 41.4961 34.063 39.7905 36.4408"
      fill="none"
      stroke="url(#quentro-shield-grad)"
      strokeWidth="1.75"
      strokeLinecap="round"
      opacity="0.65"
    />

    {/* Stylized Q-Pass vector emblem */}
    <circle
      cx="27.5"
      cy="27.5"
      r="10.2"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.6"
    />
    <path
      d="M31.5 31.5L38.2 38.2"
      stroke="url(#quentro-shield-grad)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <rect
      x="24.2"
      y="24.2"
      width="6.6"
      height="6.6"
      rx="1.6"
      fill="url(#quentro-shield-grad)"
    />
  </svg>
);

export const RioHomeView: React.FC<RioHomeViewProps> = ({
  orders,
  activeOrderSlot,
  onSelectSlot,
  onOpenOrder,
  onOpenQuentroV2,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [pressedSlot, setPressedSlot] = useState<string | null>(null);
  const [quentroPressed, setQuentroPressed] = useState(false);

  const handleTriggerCard = (slot: '1' | '2' | '3' | '4') => {
    setPressedSlot(slot);
    onSelectSlot(slot);
    onOpenOrder(slot);
    setTimeout(() => {
      setPressedSlot(null);
    }, 180);
  };

  const handleTriggerQuentro = () => {
    setQuentroPressed(true);
    setTimeout(() => {
      setQuentroPressed(false);
    }, 180);
    if (onOpenQuentroV2) {
      onOpenQuentroV2();
    }
  };

  const ticketSlots = [
    { slot: '1' as const, order: orders?.order1, sig: CARD_VISUAL_SIGNATURES[0] },
    { slot: '2' as const, order: orders?.order2, sig: CARD_VISUAL_SIGNATURES[1] },
    { slot: '3' as const, order: orders?.order3, sig: CARD_VISUAL_SIGNATURES[2] },
    { slot: '4' as const, order: orders?.order4, sig: CARD_VISUAL_SIGNATURES[3] },
  ];

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#040406] text-white flex flex-col items-center justify-start select-none overflow-x-hidden overflow-y-auto overscroll-y-contain pb-32 pt-[max(env(safe-area-inset-top,12px),18px)] touch-manipulation">
      {/* 1. Cinematic Multi-Layered CSS Atmospheric Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#040406]" aria-hidden="true">
        {/* Deep obsidian radial base */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 95% 58% at 50% -6%, rgba(165, 12, 32, 0.34) 0%, rgba(72, 6, 16, 0.16) 42%, rgba(4, 4, 6, 0.98) 78%)',
          }}
        />

        {/* Animated crimson volumetric spotlights */}
        <div
          className="vigarista-aurora-a absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full blur-[95px]"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 24, 52, 0.34) 0%, rgba(185, 16, 36, 0.12) 55%, transparent 75%)',
          }}
        />
        <div
          className="vigarista-aurora-b absolute top-[34%] -right-24 w-[360px] h-[360px] rounded-full blur-[105px]"
          style={{
            background:
              'radial-gradient(circle, rgba(225, 29, 72, 0.22) 0%, rgba(127, 29, 29, 0.08) 60%, transparent 75%)',
          }}
        />

        {/* Bottom ambient emerald-teal illumination behind Quentro highlight zone */}
        <div
          className="quentro-aura-pulse absolute bottom-[92px] left-1/2 -translate-x-1/2 w-[440px] h-[220px] rounded-full blur-[90px]"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 229, 187, 0.18) 0%, rgba(6, 182, 212, 0.08) 55%, transparent 78%)',
          }}
        />

        {/* Subtle architectural micro-grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
            backgroundSize: '38px 38px',
            maskImage:
              'radial-gradient(ellipse 85% 65% at 50% 24%, black 25%, transparent 85%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 65% at 50% 24%, black 25%, transparent 85%)',
          }}
        />

        {/* Fine floating crimson light motes */}
        {!prefersReducedMotion &&
          FLOATING_MOTES.map((mote, i) => (
            <span
              key={i}
              className="vigarista-mote absolute rounded-full bg-[#ff3b56]"
              style={
                {
                  left: mote.left,
                  bottom: mote.bottom,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  boxShadow: '0 0 8px rgba(255, 42, 72, 0.9)',
                  '--mote-dur': mote.dur,
                  '--mote-delay': mote.delay,
                  '--mote-x': mote.drift,
                } as React.CSSProperties
              }
            />
          ))}
      </div>

      {/* 2. Main Interactive Container */}
      <div className="relative z-10 w-full max-w-[430px] md:max-w-[780px] mx-auto px-4 sm:px-5 pt-4 sm:pt-6 flex flex-col items-center">
        {/* HERO BRAND SECTION: Metallic VIGARISTA Wordmark */}
        <header className="w-full flex flex-col items-center text-center mb-5 sm:mb-6">
          {/* Vector Crown Crest SVG */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-1.5"
          >
            <svg
              viewBox="0 0 64 28"
              className="w-11 h-5 drop-shadow-[0_0_12px_rgba(255,30,56,0.7)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="vigarista-crown-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff7588" />
                  <stop offset="50%" stopColor="#ff1e38" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
              </defs>
              <path
                d="M11 23L6 9L20.5 16L32 4L43.5 16L58 9L53 23H11Z"
                fill="rgba(255, 30, 56, 0.14)"
                stroke="url(#vigarista-crown-grad)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <line
                x1="13"
                y1="26"
                x2="51"
                y2="26"
                stroke="url(#vigarista-crown-grad)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>

          {/* Letter-by-letter Metallic VIGARISTA Reveal + Sweeping Red Glow */}
          <h1
            aria-label="VIGARISTA"
            className="vigarista-display-font vigarista-logo-aura relative flex items-center justify-center leading-none tracking-[0.06em] select-none"
          >
            {VIGARISTA_LETTERS.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 20, scale: 0.84, filter: 'blur(6px)' }
                }
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{
                  duration: 0.52,
                  delay: prefersReducedMotion ? 0 : 0.045 * idx,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                className="relative inline-block text-[54px] sm:text-[64px] md:text-[72px] font-black uppercase"
              >
                {/* Depth shadow backing */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-[3px] text-[#45060e] opacity-90 select-none pointer-events-none"
                >
                  {char}
                </span>

                {/* Brushed silver/titanium metallic body */}
                <span className="relative vigarista-metallic-letter">{char}</span>

                {/* Synchronized neon-red beam sweeping across typography */}
                <span
                  aria-hidden="true"
                  className="vigarista-red-sweep-text absolute inset-0 select-none pointer-events-none"
                >
                  {char}
                </span>
              </motion.span>
            ))}
          </h1>

          {/* Subtitle with multi-color word emphasis & light beam */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 text-[13px] sm:text-[14px] font-medium text-zinc-400 tracking-wide"
          >
            Selecione seu{' '}
            <span className="text-white font-semibold">ingresso</span>{' '}
            <span className="text-[#ff3b56] font-bold">Ticketmaster</span> ou acesse a{' '}
            <span className="text-[#00e5bb] font-bold">Quentro</span>
          </motion.p>

          {/* Hairline crimson horizon divider */}
          <motion.div
            initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.65, delay: prefersReducedMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 w-full max-w-[260px] h-[1px] bg-gradient-to-r from-transparent via-[#ff243d]/65 to-transparent"
          />
        </header>

        {/* SECTION 1: 4 Independent Ticketmaster Cards */}
        <section
          aria-label="Acessos Ticketmaster"
          className="w-full grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {ticketSlots.map(({ slot, order, sig }, idx) => {
            const isSelected = activeOrderSlot === slot;
            const isPressed = pressedSlot === slot;
            const ticketQty =
              order?.items && order.items.length > 0
                ? order.items.length
                : order?.quantity || 1;
            const formattedPrice = (order?.ticketPrice ?? 0).toLocaleString('pt-BR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            const sectorLabel = order?.sector || 'Setor disponível';
            const attendeeLabel = order?.attendeeName || 'Titular cadastrado';
            const orderCode = order?.orderNumber ? `#${order.orderNumber}` : `#000${sig.code}`;

            return (
              <motion.button
                key={slot}
                id={`slot-ticket-card-${slot}`}
                type="button"
                onClick={() => handleTriggerCard(slot)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReducedMotion ? 0 : 0.24 + idx * 0.075,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                aria-label={`Abrir Ticketmaster Ingresso ${sig.code} - ${sectorLabel}`}
                className={`group relative w-full min-h-[84px] rounded-2xl border p-3.5 sm:p-4 text-left overflow-hidden transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff2e4c] [-webkit-tap-highlight-color:transparent] ${
                  sig.accentBorder
                } ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#17090d]/95 via-[#0d0c10]/95 to-[#09090c]/95 shadow-[0_12px_30px_rgba(0,0,0,0.75),0_0_24px_rgba(255,30,56,0.16)]'
                    : 'bg-gradient-to-br from-[#12090c]/90 via-[#0b0b0e]/95 to-[#08080a]/95 shadow-[0_10px_28px_rgba(0,0,0,0.68)]'
                } ${isPressed ? 'brightness-125' : ''}`}
              >
                {/* Dynamic hover/touch neon illumination overlay */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${sig.accentFrom} via-transparent to-transparent opacity-40 group-hover:opacity-90 transition-opacity duration-300`}
                />

                {/* Top metallic rim reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 group-hover:via-[#ff4d63]/70 to-transparent transition-colors duration-300"
                />

                {/* Subtle light sweep on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-y-6 left-0 w-24 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent -translate-x-32 group-hover:translate-x-[420%] transition-transform duration-700 ease-out skew-x-[-20deg]"
                />

                <div className="relative z-10 flex items-center justify-between gap-3">
                  {/* Left: Independent SVG Ticket Stub Graphic */}
                  <TicketStubSvg
                    index={idx}
                    code={sig.code}
                    stops={sig.barStops as [string, string]}
                    patternType={sig.patternType}
                  />

                  {/* Middle: Independent Ticketmaster Title & Real Order Metadata */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[14.5px] sm:text-[15px] font-bold tracking-tight truncate">
                        <span className="text-zinc-100">Ticketmaster</span>{' '}
                        <span className="text-[#ff455e]">Ingresso {sig.code}</span>
                      </h2>
                      <span className="text-[11px] font-mono tabular-nums text-zinc-400 shrink-0">
                        {orderCode}
                      </span>
                    </div>

                    <p className="text-[13px] font-semibold text-zinc-200 truncate leading-snug">
                      {sectorLabel}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-400 truncate tabular-nums">
                      <span className="truncate">{attendeeLabel}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="shrink-0">
                        {ticketQty} {ticketQty > 1 ? 'ingressos' : 'ingresso'}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="shrink-0 text-zinc-300 font-medium">
                        R$ {formattedPrice}
                      </span>
                    </div>
                  </div>

                  {/* Right: Animated Navigation Arrow */}
                  <div
                    aria-hidden="true"
                    className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.08] group-hover:border-[#ff334b]/50 group-hover:bg-[#ff1e38]/15 flex items-center justify-center shrink-0 transition-all duration-200"
                  >
                    <ChevronRight className="vigarista-arrow-drift w-4 h-4 text-[#ff455e] group-hover:text-white group-hover:translate-x-0.5 transition-all duration-200" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </section>

        {/* SECTION 2: Featured Quentro Card (Emerald / Turquoise Highlight) */}
        <section aria-label="Quentro em destaque" className="w-full mt-5 sm:mt-6">
          <motion.div
            id="btn-access-quentrov2-floating"
            role="button"
            tabIndex={0}
            onClick={handleTriggerQuentro}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTriggerQuentro();
              }
            }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.58,
              delay: prefersReducedMotion ? 0 : 0.54,
              ease: [0.16, 1, 0.3, 1],
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.005 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            aria-label="Abrir Quentro Carteira Digital"
            className={`group relative w-full rounded-[22px] border border-[#00e5bb]/35 hover:border-[#00e5bb]/75 p-4 sm:p-5 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5bb] shadow-[0_18px_46px_rgba(0,0,0,0.85),0_0_32px_rgba(0,229,187,0.16)] transition-colors duration-300 [-webkit-tap-highlight-color:transparent] ${
              quentroPressed ? 'brightness-110' : ''
            }`}
            style={{
              background:
                'linear-gradient(135deg, rgba(6, 30, 27, 0.96) 0%, rgba(5, 17, 20, 0.98) 52%, rgba(7, 25, 31, 0.96) 100%)',
            }}
          >
            {/* Ambient emerald/turquoise top specular line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e5bb]/80 to-transparent"
            />

            {/* Radial emerald glow corner */}
            <div
              aria-hidden="true"
              className="quentro-aura-pulse pointer-events-none absolute -top-12 -left-10 w-52 h-40 rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(0, 229, 187, 0.24) 0%, rgba(6, 182, 212, 0.08) 60%, transparent 80%)',
              }}
            />

            {/* Continuous subtle sheen bar gliding smoothly */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="vigarista-sheen-bar pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-transparent via-[#00e5bb]/[0.12] to-transparent"
              />
            )}

            <div className="relative z-10 flex items-center justify-between gap-3.5 sm:gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <QuentroWalletSvg />

                <div className="min-w-0 flex flex-col items-start text-left">
                  {/* Letter-by-letter Quentro display title */}
                  <h2 className="flex items-center text-[20px] sm:text-[22px] font-extrabold tracking-tight leading-tight">
                    {QUENTRO_LETTERS.map((char, i) => (
                      <motion.span
                        key={`${char}-${i}`}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.4,
                          delay: prefersReducedMotion ? 0 : 0.62 + i * 0.035,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={
                          i === 0
                            ? 'text-[#00e5bb]'
                            : 'text-white group-hover:text-[#d9fff7] transition-colors duration-200'
                        }
                      >
                        {char}
                      </motion.span>
                    ))}
                  </h2>

                  <p className="text-[13px] font-medium text-[#8eead7] tracking-wide leading-snug">
                    Carteira Digital
                  </p>
                </div>
              </div>

              {/* Action CTA "Abrir" */}
              <div className="shrink-0 flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00e5bb] to-[#10b981] group-hover:from-[#2ef2cd] group-hover:to-[#14c98e] text-[#031c18] px-4 py-2.5 text-[13px] font-extrabold tracking-wide shadow-[0_6px_20px_rgba(0,229,187,0.32)] transition-all duration-200">
                <span className="whitespace-nowrap">Abrir</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-0.5 transition-transform duration-200" />
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
};
