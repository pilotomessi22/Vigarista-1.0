/**
 * Quentro v2 Screen Component
 * Componente pronto para importação sem conflitos em outros projetos
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveScreen, ConcertEvent, Ticket, UserProfile } from './types';
import { initialEvents, initialUserProfile, pastEvents as mockPastEvents } from './data/mockEvents';
import { HomeScreen } from './components/HomeScreen';
import { TicketSlider } from './components/TicketSlider';
import { SelectTicketsScreen } from './components/SelectTicketsScreen';
import { TransferTicketScreen } from './components/TransferTicketScreen';
import { IngressosListScreen } from './components/IngressosListScreen';
import { AccountScreen } from './components/AccountScreen';
import { InfoModal } from './components/InfoModal';
import { HelpModal } from './components/HelpModal';
import { NotificationsModal } from './components/NotificationsModal';
import { DiscreteScaleAdjuster } from './components/DiscreteScaleAdjuster';
import { AddToHomeScreenModal } from './components/AddToHomeScreenModal';

export interface QuentroV2Props {
  onClose?: () => void;
  initialEventId?: string;
  className?: string;
}

export function QuentroV2Screen({ onClose, initialEventId, className = '' }: QuentroV2Props) {
  const STORAGE_KEY = 'quentro_events_v9';
  const SANDY_MIGRATION_KEY = 'quentro_sandy_migrated_v1';

  // Local storage backed state
  const [events, setEvents] = useState<ConcertEvent[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: ConcertEvent[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const alreadyMigrated = localStorage.getItem(SANDY_MIGRATION_KEY) === 'true';
          const sandyTemplate = initialEvents[0];
          const nonBtsParsed = parsed.filter(
            (evt) =>
              evt.id !== 'bts-arirang-28' &&
              evt.id !== 'bts-arirang-30' &&
              !(evt.title || '').toUpperCase().includes('BTS')
          );

          if (alreadyMigrated && nonBtsParsed.length > 0) {
            return nonBtsParsed.map((evt) =>
              evt.coverImage?.includes('sandyjunior-poster.webp') ||
              evt.coverImage?.includes('sandyjunior-poster.jpeg')
                ? { ...evt, coverImage: '/sandyjunior-poster.png' }
                : evt
            );
          }

          const sourceList = nonBtsParsed.length > 0 ? nonBtsParsed : initialEvents;
          const migrated = sourceList.map((evt) => {
            const existingTickets = evt.tickets || [];
            const baseTemplate = existingTickets[0] || sandyTemplate.tickets[0];
            const nextTickets: Ticket[] = Array.from(
              { length: existingTickets.length > 0 ? existingTickets.length : 4 },
              (_, idx) => {
                const existing = existingTickets[idx];
                return {
                  ...(existing || baseTemplate),
                  id: existing?.id || `tkt-sj-${idx + 1}`,
                  eventId: evt.id,
                  dateText: existing?.dateText || 'Sábado 03/07/2027',
                  openingTime: existing?.openingTime || '16:30',
                  startTime: existing?.startTime || '19:30',
                };
              }
            );

            return {
              ...evt,
              title: evt.title || 'Sandy e Junior | São Paulo',
              venue: evt.venue || 'Nubank Parque',
              city: evt.city || 'São Paulo, SP',
              dateFormatted: evt.dateFormatted || 'Sábado 3 19:30hs',
              shortDate: evt.shortDate || '03/07/2027',
              headerSubtitle: evt.headerSubtitle || '03/07/2027 - Nubank Parque',
              dayOfWeek: evt.dayOfWeek || 'Sábado',
              dayNumber: evt.dayNumber || '3',
              monthYear: evt.monthYear || 'Julho 2027',
              fullDate: evt.fullDate || 'Sábado, 03/07/2027 · 19:30hs',
              coverImage:
                !evt.coverImage ||
                evt.coverImage.includes('sandyjunior-poster.webp') ||
                evt.coverImage.includes('sandyjunior-poster.jpeg') ||
                evt.coverImage.includes('djavan-poster')
                  ? '/sandyjunior-poster.png'
                  : evt.coverImage,
              tickets: nextTickets,
            };
          });

          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
            localStorage.setItem(SANDY_MIGRATION_KEY, 'true');
          } catch (err) {
            console.error('Failed to persist migrated events:', err);
          }
          return migrated;
        }
      } catch (err) {
        console.error('Failed to parse saved events:', err);
      }
    }
    try {
      localStorage.setItem(SANDY_MIGRATION_KEY, 'true');
    } catch (err) {
      console.error(err);
    }
    return initialEvents;
  });

  const [homeHeaderTitle, setHomeHeaderTitle] = useState<string>(() => {
    return localStorage.getItem('quentro_home_title') || 'Meus ingressos';
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('quentro_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...initialUserProfile,
          ...parsed,
        };
      } catch {
        return initialUserProfile;
      }
    }
    return initialUserProfile;
  });

  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');
  const [transferReturnScreen, setTransferReturnScreen] = useState<ActiveScreen>('ticket_detail');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialEventId || initialEvents[0].id
  );
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([]);
  const [ticketIndexToView, setTicketIndexToView] = useState<number>(0);

  // Modals & Display Options
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showAddToHomeModal, setShowAddToHomeModal] = useState(false);

  // Discrete App Scale (Zoom / Sizing control)
  const [appScale, setAppScale] = useState<number>(() => {
    const saved = localStorage.getItem('quentro_app_scale');
    return saved ? Number(saved) : 100;
  });
  const [showScaleAdjuster, setShowScaleAdjuster] = useState<boolean>(() => {
    return localStorage.getItem('quentro_show_scale_pill') === 'true';
  });

  // Sync scale to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('quentro_app_scale', String(appScale));
    } catch (e) {
      console.error('Error saving app scale:', e);
    }
  }, [appScale]);

  useEffect(() => {
    try {
      localStorage.setItem('quentro_show_scale_pill', String(showScaleAdjuster));
    } catch (e) {
      console.error('Error saving scale adjuster visibility:', e);
    }
  }, [showScaleAdjuster]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (e) {
      console.error('Error saving events:', e);
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem('quentro_home_title', homeHeaderTitle);
    } catch (e) {
      console.error('Error saving home title:', e);
    }
  }, [homeHeaderTitle]);

  // Always scroll to top of the app when switching screens
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeScreen]);

  useEffect(() => {
    try {
      localStorage.setItem('quentro_profile', JSON.stringify(userProfile));
    } catch (e) {
      console.error('Error saving profile:', e);
    }
  }, [userProfile]);

  const selectedEvent =
    events.find((e) => e.id === selectedEventId) ||
    mockPastEvents.find((e) => e.id === selectedEventId) ||
    events[0];

  // Handlers
  const handleSelectEvent = (event: ConcertEvent) => {
    setSelectedEventId(event.id);
    setTicketIndexToView(0);
    setActiveScreen('ingressos_list');
  };

  const handleUpdateTicket = (ticketId: string, updatedFields: Partial<Ticket>) => {
    setEvents((prevEvents) => {
      const next = prevEvents.map((evt) => ({
        ...evt,
        tickets: evt.tickets.map((tkt) =>
          tkt.id === ticketId ? { ...tkt, ...updatedFields } : tkt
        ),
      }));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  const handleUpdateEvent = (eventId: string, updatedFields: Partial<ConcertEvent>) => {
    setEvents((prevEvents) => {
      const next = prevEvents.map((evt) =>
        evt.id === eventId ? { ...evt, ...updatedFields } : evt
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  const isLegacyPastEvent = (e: ConcertEvent) => {
    if (e.id.startsWith('custom-evt-')) return false;
    return (
      e.id === 'bts-arirang-28' ||
      e.dayNumber === '28' ||
      Boolean(e.shortDate?.startsWith('28/10')) ||
      e.id === 'bts-arirang-30' ||
      e.dayNumber === '30' ||
      Boolean(e.shortDate?.startsWith('30/10'))
    );
  };

  const upcomingEvents = events;

  const handleAddUpcomingEvent = (config?: {
    title?: string;
    venue?: string;
    dateFormatted?: string;
    monthYear?: string;
    ticketCount?: number;
    sector?: string;
    category?: 'Meia-Entrada' | 'Inteira';
    coverImage?: string;
  }) => {
    const templateEvt = upcomingEvents[0] || initialEvents[0];
    const nowId = `custom-evt-${Date.now()}`;
    const title = config?.title?.trim() || templateEvt.title || 'Sandy e Junior | São Paulo';
    const venue = config?.venue?.trim() || templateEvt.venue || 'Nubank Parque';
    const dateFormatted = config?.dateFormatted?.trim() || templateEvt.dateFormatted || 'Sábado 3 19:30hs';
    const monthYear = config?.monthYear?.trim() || templateEvt.monthYear || 'Julho 2027';
    const ticketCount = Math.min(12, Math.max(1, config?.ticketCount ?? 4));
    const sector = config?.sector || 'Cadeira Inferior';
    const category = config?.category || 'Meia-Entrada';
    const coverImage = config?.coverImage || templateEvt.coverImage || '/sandyjunior-poster.png';

    const parts = dateFormatted.split(/\s+/);
    const dayOfWeek = parts[0] || 'Sábado';
    const dayNumber = parts[1] && /^\d+$/.test(parts[1]) ? parts[1] : '3';
    const timeMatch = dateFormatted.match(/\d{1,2}:\d{2}/);
    const startTime = timeMatch ? timeMatch[0] : '19:30';

    const priceBySector: Record<string, { meia: string; inteira: string }> = {
      'Cadeira Superior': { meia: '365,00', inteira: '350,00' },
      Pista: { meia: '195,00', inteira: '390,00' },
      'Cadeira Inferior': { meia: '295,00', inteira: '590,00' },
      'Pista Premium': { meia: '345,00', inteira: '690,00' },
    };
    const sectorPrices = priceBySector[sector] || priceBySector['Cadeira Inferior'];
    const isInteira = category === 'Inteira';
    const taxaText = isInteira
      ? `INTEIRA: Inteira - R$ ${sectorPrices.inteira}`
      : `ESTUDA: Meia-Entrada - R$ ${sectorPrices.meia}`;

    const generatedTickets: Ticket[] = Array.from({ length: ticketCount }, (_, idx) => ({
      id: `tkt-${nowId}-${idx + 1}`,
      eventId: nowId,
      category,
      categoryBanner: isInteira ? 'INTEIRA' : 'MEIA-ENTRADA',
      sector,
      section: sector.toUpperCase(),
      row: 'Não numerado',
      seat: '-',
      gate: 'Portão 1',
      titularName: userProfile.name || 'Kiara Feitosa',
      taxaText,
      dateText: `${dayOfWeek} ${templateEvt.shortDate || '03/07/2027'}`,
      openingTime: '16:30',
      startTime,
      qrData: `QTR-${nowId.toUpperCase()}-${idx + 1}`,
    }));

    const newEvent: ConcertEvent = {
      id: nowId,
      title,
      venue,
      city: templateEvt.city || 'São Paulo, SP',
      dateFormatted,
      shortDate: templateEvt.shortDate || '03/07/2027',
      headerSubtitle: `${templateEvt.shortDate || '03/07/2027'} - ${venue}`,
      dayOfWeek,
      dayNumber,
      monthYear,
      fullDate: `${dateFormatted} · ${venue}`,
      coverImage,
      status: 'upcoming',
      tickets: generatedTickets,
    };

    setEvents((prevEvents) => {
      const next = [...prevEvents, newEvent];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  const handleRemoveUpcomingEvent = (eventId: string) => {
    setEvents((prevEvents) => {
      const next = prevEvents.filter((evt) => evt.id !== eventId);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
    if (selectedEventId === eventId) {
      const fallback = events.find((evt) => evt.id !== eventId);
      if (fallback) setSelectedEventId(fallback.id);
    }
  };

  const handleUpdateTicketCount = (eventId: string, newCount: number) => {
    if (newCount < 1 || newCount > 10) return;
    setEvents((prevEvents) => {
      const next = prevEvents.map((evt) => {
        if (evt.id !== eventId) return evt;
        const currentTickets = [...evt.tickets];
        if (currentTickets.length === newCount) return evt;

        let updatedTickets: Ticket[] = [];
        if (newCount > currentTickets.length) {
          updatedTickets = [...currentTickets];
          const template = currentTickets[currentTickets.length - 1] || currentTickets[0];
          for (let i = currentTickets.length; i < newCount; i++) {
            updatedTickets.push({
              ...template,
              id: `tkt-${evt.id}-${i + 1}-${Date.now()}`,
              qrData: `QTR-${evt.id.toUpperCase()}-${i + 1}-${Date.now().toString().slice(-4)}`,
            });
          }
        } else {
          updatedTickets = currentTickets.slice(0, newCount);
        }
        return {
          ...evt,
          tickets: updatedTickets,
        };
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  const handleUpdateTitular = (ticketId: string, newName: string) => {
    handleUpdateTicket(ticketId, { titularName: newName });
  };

  const handleUpdateHomeTitle = (newTitle: string) => {
    setHomeHeaderTitle(newTitle);
    try {
      localStorage.setItem('quentro_home_title', newTitle);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProceedToTransfer = (chosenIds: string[]) => {
    setSelectedTicketIds(chosenIds);
    setTransferReturnScreen('select_transfer');
    setActiveScreen('transfer_form');
  };

  const handleConfirmTransfer = (recipient: string, method: 'email' | 'quentroId') => {
    setEvents((prevEvents) => {
      const next = prevEvents.map((evt) => {
        if (evt.id !== selectedEventId) return evt;
        return {
          ...evt,
          tickets: evt.tickets.filter((tkt) => !selectedTicketIds.includes(tkt.id)),
        };
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
    setSelectedTicketIds([]);
    setActiveScreen('home');
  };

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updated }));
  };

  const isTransferScreen = activeScreen === 'transfer_form';

  return (
    <div
      className={`${
        isTransferScreen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-screen min-h-[100dvh]'
      } bg-[#121719] text-zinc-100 flex justify-center items-stretch selection:bg-[#00D2B4] selection:text-white font-sans antialiased w-full relative ${className}`}
      style={{
        zoom: appScale !== 100 ? `${appScale}%` : undefined,
      }}
    >
      {/* Viewport Shell - Exact iPhone Proportions & Quentro theme */}
      <div
        className={`w-full max-w-full sm:max-w-[430px] ${
          isTransferScreen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-screen min-h-[100dvh]'
        } bg-[#121719] relative flex flex-col overflow-x-clip mx-auto shadow-2xl`}
      >
        <AnimatePresence initial={false}>
          {activeScreen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.9 }}
              transition={{ duration: 0.12, ease: 'linear' }}
              className="w-full flex-1 flex flex-col bg-[#121719]"
            >
              <HomeScreen
                events={events}
                pastEvents={mockPastEvents}
                homeTitle={homeHeaderTitle}
                onUpdateHomeTitle={handleUpdateHomeTitle}
                onUpdateEvent={handleUpdateEvent}
                onUpdateTicketCount={handleUpdateTicketCount}
                onSelectEvent={handleSelectEvent}
                onOpenAccount={() => setActiveScreen('account')}
                onOpenNotifications={() => setShowNotificationsModal(true)}
                onOpenAddToHome={() => setShowAddToHomeModal(true)}
                onToggleScaleAdjuster={() => setShowScaleAdjuster((prev) => !prev)}
                onClose={onClose}
              />
            </motion.div>
          )}

          {activeScreen === 'ticket_detail' && selectedEvent && (
            <motion.div
              key="ticket_detail"
              initial={{ opacity: 0.9, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0.9, x: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full flex-1 bg-[#121719]"
            >
              <TicketSlider
                event={selectedEvent}
                tickets={selectedEvent.tickets}
                initialIndex={ticketIndexToView}
                onBack={() => setActiveScreen('ingressos_list')}
                onOpenTransfer={() => {
                  const currentTkt =
                    selectedEvent.tickets[ticketIndexToView] || selectedEvent.tickets[0];
                  if (currentTkt) setSelectedTicketIds([currentTkt.id]);
                  setTransferReturnScreen('select_transfer');
                  setActiveScreen('select_transfer');
                }}
                onOpenList={() => setActiveScreen('ingressos_list')}
                onUpdateTitular={handleUpdateTitular}
                onUpdateTicket={handleUpdateTicket}
                onUpdateEvent={handleUpdateEvent}
                onOpenInfo={() => setShowInfoModal(true)}
              />
            </motion.div>
          )}

          {activeScreen === 'select_transfer' && selectedEvent && (
            <motion.div
              key="select_transfer"
              initial={{ opacity: 0.9, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0.9, x: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full flex-1 bg-[#121719]"
            >
              <SelectTicketsScreen
                event={selectedEvent}
                tickets={selectedEvent.tickets}
                onBack={() => setActiveScreen('ticket_detail')}
                onProceedToTransfer={handleProceedToTransfer}
                onUpdateEvent={handleUpdateEvent}
                onUpdateTicket={handleUpdateTicket}
              />
            </motion.div>
          )}

          {activeScreen === 'transfer_form' && (
            <motion.div
              key="transfer_form"
              initial={{ opacity: 0.9, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0.9, x: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full flex-1 flex flex-col h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#121719]"
            >
              <TransferTicketScreen
                selectedTicketCount={selectedTicketIds.length}
                userProfile={userProfile}
                onBack={() => setActiveScreen(transferReturnScreen)}
                onConfirmTransfer={handleConfirmTransfer}
              />
            </motion.div>
          )}

          {activeScreen === 'ingressos_list' && selectedEvent && (
            <motion.div
              key="ingressos_list"
              initial={{ opacity: 0.9, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0.9, x: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full flex-1 bg-[#121719]"
            >
              <IngressosListScreen
                event={selectedEvent}
                tickets={selectedEvent.tickets}
                onBack={() => setActiveScreen('home')}
                onSelectTicket={(idx) => {
                  setTicketIndexToView(idx);
                  setActiveScreen('ticket_detail');
                }}
                onUpdateEvent={handleUpdateEvent}
                onUpdateTicket={handleUpdateTicket}
              />
            </motion.div>
          )}

          {activeScreen === 'account' && (
            <motion.div
              key="account"
              initial={{ opacity: 0.9, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.9, y: 15 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="w-full flex-1 bg-[#121719]"
            >
              <AccountScreen
                userProfile={userProfile}
                onBack={() => setActiveScreen('home')}
                onUpdateProfile={handleUpdateProfile}
                onOpenHelp={() => setShowHelpModal(true)}
                upcomingEvents={upcomingEvents}
                onAddUpcomingEvent={handleAddUpcomingEvent}
                onRemoveUpcomingEvent={handleRemoveUpcomingEvent}
                appScale={appScale}
                onChangeAppScale={setAppScale}
                onOpenAddToHome={() => setShowAddToHomeModal(true)}
                showScaleAdjuster={showScaleAdjuster}
                onToggleScaleAdjuster={() => setShowScaleAdjuster((prev) => !prev)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals & Discrete Overlays */}
        {showInfoModal && selectedEvent && (
          <InfoModal event={selectedEvent} onClose={() => setShowInfoModal(false)} />
        )}
        {showHelpModal && <HelpModal onClose={() => setShowHelpModal(false)} />}
        {showNotificationsModal && (
          <NotificationsModal onClose={() => setShowNotificationsModal(false)} />
        )}
        <AddToHomeScreenModal
          isOpen={showAddToHomeModal}
          onClose={() => setShowAddToHomeModal(false)}
        />
        {showScaleAdjuster && (
          <DiscreteScaleAdjuster
            scale={appScale}
            onChangeScale={setAppScale}
            onClose={() => setShowScaleAdjuster(false)}
          />
        )}
      </div>
    </div>
  );
}

export default QuentroV2Screen;
