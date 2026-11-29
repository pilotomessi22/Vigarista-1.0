import React, { useState, useRef } from 'react';
import { Bell, User, RefreshCw, Check, X, CheckCircle2 } from 'lucide-react';
import { ConcertEvent } from '../types';

interface HomeScreenProps {
  events: ConcertEvent[];
  pastEvents: ConcertEvent[];
  homeTitle?: string;
  onUpdateHomeTitle?: (newTitle: string) => void;
  onUpdateEvent?: (eventId: string, updatedFields: Partial<ConcertEvent>) => void;
  onUpdateTicketCount?: (eventId: string, count: number) => void;
  onSelectEvent: (event: ConcertEvent) => void;
  onOpenAccount: () => void;
  onOpenNotifications: () => void;
  onOpenAddToHome?: () => void;
  onToggleScaleAdjuster?: () => void;
  onClose?: () => void;
}

type EditableField =
  | { type: 'homeTitle'; value: string }
  | { type: 'monthYear'; eventId: string; value: string }
  | { type: 'ticketCount'; eventId: string; value: string }
  | { type: 'date'; eventId: string; value: string }
  | { type: 'title'; eventId: string; value: string }
  | { type: 'venue'; eventId: string; value: string }
  | null;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  events,
  pastEvents,
  homeTitle = 'Meus ingressos',
  onUpdateHomeTitle,
  onUpdateEvent,
  onUpdateTicketCount,
  onSelectEvent,
  onOpenAccount,
  onOpenNotifications,
  onOpenAddToHome,
  onToggleScaleAdjuster,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'proximos' | 'anteriores'>('proximos');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editing, setEditing] = useState<EditableField>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetEventIdForImage, setTargetEventIdForImage] = useState<string | null>(null);
  const titleLongPressRef = useRef<NodeJS.Timeout | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTitlePressStart = () => {
    titleLongPressRef.current = setTimeout(() => {
      if (onToggleScaleAdjuster) {
        onToggleScaleAdjuster();
        if (navigator.vibrate) {
          try { navigator.vibrate(40); } catch (_) {}
        }
      }
    }, 650);
  };

  const handleTitlePressEnd = () => {
    if (titleLongPressRef.current) {
      clearTimeout(titleLongPressRef.current);
      titleLongPressRef.current = null;
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  };

  const isOct28Event = (e: ConcertEvent) =>
    e.id === 'bts-arirang-28' || e.dayNumber === '28' || Boolean(e.shortDate?.startsWith('28/10'));

  const isOct30Event = (e: ConcertEvent) =>
    e.id === 'bts-arirang-30' || e.dayNumber === '30' || Boolean(e.shortDate?.startsWith('30/10'));

  const isPastEvent = (e: ConcertEvent) => isOct28Event(e) || isOct30Event(e);

  // In "Próximos", exactly show the October 30 event (BTS WORLD TOUR 'ARIRANG' on Friday 30 20:00hs, 1 ticket)
  // Look for oct 30 in events, or fallback to an event customized as Oct 30 with 1 ticket
  const oct30Event = events.find(isOct30Event) || events[0];
  const oct30DisplayEvent: ConcertEvent = {
    ...oct30Event,
    id: oct30Event?.id || 'bts-arirang-30',
    title: "BTS WORLD TOUR 'ARIRANG'",
    venue: 'MorumBis',
    dateFormatted: 'Sexta-feira 30 20:00hs',
    shortDate: '30/10/2026',
    dayOfWeek: 'Sexta-feira',
    dayNumber: '30',
    fullDate: 'Sexta-feira 30 20:00hs',
    tickets: oct30Event?.tickets?.length > 0 ? [oct30Event.tickets[0]] : [
      {
        id: 'tkt-30-1',
        eventId: 'bts-arirang-30',
        category: 'Inteira',
        categoryBanner: 'INTEIRA',
        sector: 'Cadeira Inferior',
        section: 'CADEIRA INFERIOR',
        row: 'Não numerado',
        seat: '-',
        gate: 'Portão 1',
        titularName: 'Kiara Feitosa',
        taxaText: 'INTEIRA: Inteira - R$ 1.080',
        qrData: 'QTR-BTS-2026-ARIRANG-30OCT-001',
      },
    ],
  };

  const pastEventsFromEvents = events
    .filter(isPastEvent)
    .sort((a, b) => {
      if (isOct28Event(a) && isOct30Event(b)) return -1;
      if (isOct30Event(a) && isOct28Event(b)) return 1;
      return 0;
    })
    .map((e) => ({
      ...e,
      monthYear: !e.monthYear || e.monthYear === 'Março 2025' ? 'Outubro 2026' : e.monthYear,
      dateFormatted: isOct30Event(e)
        ? (e.dateFormatted || 'Sexta-feira 30 20:00hs')
        : e.dateFormatted,
    }));

  const displayedEvents =
    activeTab === 'proximos'
      ? [oct30DisplayEvent]
      : pastEventsFromEvents.length > 0
      ? pastEventsFromEvents
      : pastEvents;

  // Group events by monthYear for 'anteriores' tab
  const groupedEvents = displayedEvents.reduce((acc, event) => {
    const key = event.monthYear || 'Outubro 2026';
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {} as Record<string, ConcertEvent[]>);

  const hasEvents = displayedEvents.length > 0;

  // Save inline edit
  const handleSaveEdit = () => {
    if (!editing) return;
    const trimmed = editing.value.trim();

    if (editing.type === 'homeTitle') {
      if (trimmed && onUpdateHomeTitle) {
        onUpdateHomeTitle(trimmed);
        showToast('Título salvo com sucesso!');
      }
    } else if (editing.type === 'monthYear') {
      if (trimmed && onUpdateEvent) {
        onUpdateEvent(editing.eventId, { monthYear: trimmed });
        showToast('Mês/Ano salvo com sucesso!');
      }
    } else if (editing.type === 'ticketCount') {
      const parsed = parseInt(trimmed.replace(/\D/g, ''), 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 12 && onUpdateTicketCount) {
        onUpdateTicketCount(editing.eventId, parsed);
        showToast(`${parsed} ${parsed === 1 ? 'ingresso salvo' : 'ingressos salvos'}!`);
      }
    } else if (editing.type === 'date') {
      if (trimmed && onUpdateEvent) {
        const parts = trimmed.split(' ');
        const dayNumber = parts.length > 1 ? parts[parts.length - 1] : '';
        const dayOfWeek = parts.length > 1 ? parts.slice(0, -1).join(' ') : trimmed;

        onUpdateEvent(editing.eventId, {
          dayOfWeek,
          dayNumber,
          dateFormatted: trimmed,
          fullDate: `${trimmed} 20:00hs`,
        });
        showToast('Data salva com sucesso!');
      }
    } else if (editing.type === 'title') {
      if (trimmed && onUpdateEvent) {
        onUpdateEvent(editing.eventId, { title: trimmed });
        showToast('Título do evento salvo!');
      }
    } else if (editing.type === 'venue') {
      if (trimmed && onUpdateEvent) {
        const currentEvt = events.find((e) => e.id === editing.eventId);
        const shortDate = currentEvt?.shortDate || '30/10/2026';
        onUpdateEvent(editing.eventId, {
          venue: trimmed,
          headerSubtitle: `${shortDate} – ${trimmed}`,
        });
        showToast('Local do evento salvo!');
      }
    }

    setEditing(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditing(null);
    }
  };

  // Image Upload handler
  const handleTriggerImageUpload = (eventId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTargetEventIdForImage(eventId);
    fileInputRef.current?.click();
  };

  const startLongPressImage = (eventId: string) => {
    longPressTimerRef.current = setTimeout(() => {
      handleTriggerImageUpload(eventId);
    }, 600);
  };

  const cancelLongPressImage = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && targetEventIdForImage && onUpdateEvent) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        onUpdateEvent(targetEventIdForImage, { coverImage: result });
        showToast('Foto da capa atualizada e salva!');
      };
      reader.readAsDataURL(file);
    }
    if (e.target) e.target.value = '';
  };

  const formatDayDisplay = (evt: ConcertEvent) => {
    return (
      evt.dateFormatted ||
      `${evt.dayOfWeek || ''} ${evt.dayNumber || ''} 20:00hs`.trim()
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#111718] text-white w-full select-none font-sans relative">
      {/* Hidden file input for cover photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Floating Save Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0E1414] border border-[#00D2B4]/40 text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 text-[13px] font-medium animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#00D2B4]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header - Exact replica of reference image 2 */}
      <header
        className="w-full px-4 pt-2 select-none"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        {/* Top Line: Title + Notifications + User Account */}
        <div className="flex items-center justify-between w-full mb-3.5">
          {/* Editable Title: "Meus ingressos" */}
          {editing?.type === 'homeTitle' ? (
            <div
              className="flex items-center gap-1.5 flex-1 max-w-[240px]"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="text"
                value={editing.value}
                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                onKeyDown={handleKeyDown}
                onBlur={handleSaveEdit}
                autoFocus
                className="bg-[#182023] border border-[#00D2B4] rounded-[8px] px-2 py-0.5 text-[22px] font-normal text-white w-full focus:outline-none"
              />
              <button
                onClick={handleSaveEdit}
                className="p-1 rounded bg-[#00D2B4] text-[#161C1C] hover:opacity-90 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
              </button>
              <button
                onClick={() => setEditing(null)}
                className="p-1 rounded bg-[#2A343A] text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setEditing({ type: 'homeTitle', value: homeTitle });
              }}
              onMouseDown={handleTitlePressStart}
              onMouseUp={handleTitlePressEnd}
              onMouseLeave={handleTitlePressEnd}
              onTouchStart={handleTitlePressStart}
              onTouchEnd={handleTitlePressEnd}
              className="cursor-pointer inline-flex items-center py-0.5 select-none"
              title="Toque para editar ou segure para ajuste de escala"
            >
              <h1 className="text-[22px] font-medium text-white tracking-tight leading-none">
                {homeTitle}
              </h1>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Notification Bell Button */}
            <button
              id="btn-home-notifications"
              onClick={onClose || onOpenNotifications}
              className="w-[38px] h-[38px] rounded-[10px] bg-[#172023] active:scale-95 text-[#91A2A6] hover:text-white flex items-center justify-center transition-all cursor-pointer"
              aria-label="Notificações"
            >
              <Bell className="w-[18px] h-[18px] stroke-[1.4]" />
            </button>

            {/* User Profile Button */}
            <button
              id="btn-home-account"
              onClick={onOpenAccount}
              className="w-[38px] h-[38px] rounded-[10px] bg-[#172023] active:scale-95 text-[#91A2A6] hover:text-white flex items-center justify-center transition-all cursor-pointer"
              aria-label="Conta do Usuário"
            >
              <User className="w-[18px] h-[18px] stroke-[1.4]" />
            </button>
          </div>
        </div>

        {/* Tab Switcher: "Próximos" & "Anterior" - Exact pill design matching reference image 2 */}
        <div className="bg-[#172023] p-1 rounded-[14px] h-[48px] flex items-center w-full">
          <button
            id="tab-home-proximos"
            onClick={() => setActiveTab('proximos')}
            className={`w-1/2 h-full text-center text-[14px] rounded-[11px] flex items-center justify-center transition-all cursor-pointer ${
              activeTab === 'proximos'
                ? 'bg-white text-black font-semibold shadow-xs'
                : 'text-[#62737A] hover:text-zinc-200 font-normal'
            }`}
          >
            Próximos
          </button>
          <button
            id="tab-home-anterior"
            onClick={() => setActiveTab('anteriores')}
            className={`w-1/2 h-full text-center text-[14px] rounded-[11px] flex items-center justify-center transition-all cursor-pointer ${
              activeTab === 'anteriores'
                ? 'bg-white text-black font-semibold shadow-xs'
                : 'text-[#62737A] hover:text-zinc-200 font-normal'
            }`}
          >
            Anterior
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        className="flex-1 px-4 pt-3.5 pb-6 w-full flex flex-col"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
        }}
      >
        {!hasEvents ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4 pb-20 pt-6">
            <h2 className="text-white font-medium text-[15.5px] tracking-tight leading-snug">
              {activeTab === 'anteriores'
                ? 'Nenhum ingresso anterior.'
                : 'Ainda não há ingressos em sua conta.'}
            </h2>
            <p className="text-[#889B9B] text-[13px] leading-relaxed max-w-[270px] mx-auto mt-2">
              {activeTab === 'anteriores'
                ? 'Seus ingressos utilizados ou passados serão listados aqui.'
                : 'Ao comprar seus ingressos, selecione Quentro como método de entrega.'}
            </p>
            <button
              id="btn-refresh-empty"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="text-[#00D2B4] hover:text-[#2fe6cb] active:scale-95 text-[13.5px] font-medium transition-all cursor-pointer mt-6 flex items-center gap-2"
            >
              {isRefreshing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
          </div>
        ) : activeTab === 'proximos' ? (
          /* ========================================================================= */
          /* VERTICAL CARD - EXACT REPLICA OF REFERENCE IMAGE 2                         */
          /* No "Outubro 2026" header above it, full-width artwork with AGORA badge    */
          /* Separate dark bottom info container with rounded corners                  */
          /* ========================================================================= */
          <div className="pt-2 w-full flex flex-col">
            {displayedEvents.map((event) => {
              const ticketCount = 1; // Strict requirement: display "1 ingresso"
              const dayDisplay = 'Sexta-feira 30 20:00hs';

              const isEditingTicketCount =
                editing?.type === 'ticketCount' && editing.eventId === event.id;
              const isEditingDate =
                editing?.type === 'date' && editing.eventId === event.id;
              const isEditingTitle =
                editing?.type === 'title' && editing.eventId === event.id;
              const isEditingVenue =
                editing?.type === 'venue' && editing.eventId === event.id;

              return (
                <div
                  key={event.id}
                  id={`event-card-${event.id}`}
                  onClick={() => {
                    if (!editing) {
                      onSelectEvent(event);
                    }
                  }}
                  className="w-full flex flex-col cursor-pointer select-none active:scale-[0.99] transition-transform duration-150"
                >
                  {/* Top Image Box with "AGORA" badge in bottom left */}
                  <div
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleTriggerImageUpload(event.id);
                    }}
                    onTouchStart={() => startLongPressImage(event.id)}
                    onTouchEnd={cancelLongPressImage}
                    onTouchCancel={cancelLongPressImage}
                    className="w-full rounded-[16px] overflow-hidden bg-white relative flex items-start justify-center shadow-md"
                    style={{
                      borderRadius: '16px',
                      aspectRatio: '768 / 708',
                    }}
                  >
                    <img
                      src={event.coverImage || '/bts-card-oficial.jpeg'}
                      alt={event.title}
                      className="w-full object-cover block select-none pointer-events-none"
                      style={{
                        width: '100%',
                        height: 'auto',
                        aspectRatio: '1 / 1',
                        objectPosition: 'top center',
                        transform: 'scale(1.002)',
                        transformOrigin: 'top center',
                      }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src.includes('.jpeg')) {
                          target.src = '/bts-card-oficial.png';
                        } else if (target.src.includes('.png')) {
                          target.src = '/bts-card-oficial.jpg';
                        }
                      }}
                      loading="eager"
                      decoding="async"
                    />

                    {/* Green AGORA Badge - Exact match to reference image 2 */}
                    <div
                      className="absolute bottom-3 left-3 bg-[#69F0AE] text-[#0B3828] text-[11px] font-black tracking-wider px-2 py-0.5 rounded-[4px] uppercase shadow-sm select-none z-10"
                      style={{
                        letterSpacing: '0.04em',
                      }}
                    >
                      AGORA
                    </div>
                  </div>

                  {/* Bottom Info Box - Dark background with rounded corners placed immediately below with small gap matching reference */}
                  <div
                    className="w-full bg-[#161E21] rounded-[16px] mt-1.5 px-4 py-3 flex flex-col justify-center space-y-1 shadow-sm"
                    style={{
                      borderRadius: '16px',
                    }}
                  >
                    {/* Line 1: "1 ingresso" (greenish cyan) + "Sexta-feira 30 20:00hs" (gray) */}
                    <div className="flex items-center gap-2 leading-none">
                      {isEditingTicketCount ? (
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editing.value}
                            onChange={(e) =>
                              setEditing({ ...editing, value: e.target.value })
                            }
                            onKeyDown={handleKeyDown}
                            onBlur={handleSaveEdit}
                            autoFocus
                            className="bg-[#101517] border border-[#00D2B4] rounded px-1.5 py-0.5 text-[12px] font-normal text-[#00D2B4] w-12 focus:outline-none text-center"
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="p-0.5 rounded bg-[#00D2B4] text-[#0A1A18] hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>
                      ) : (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({
                              type: 'ticketCount',
                              eventId: event.id,
                              value: `${ticketCount}`,
                            });
                          }}
                          className="text-[#00D2B4] font-normal text-[12.5px] tracking-normal shrink-0 inline-block cursor-pointer"
                        >
                          1 ingresso
                        </span>
                      )}

                      {/* Date display */}
                      {isEditingDate ? (
                        <div
                          className="flex items-center gap-1 flex-1 min-w-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editing.value}
                            onChange={(e) =>
                              setEditing({ ...editing, value: e.target.value })
                            }
                            onKeyDown={handleKeyDown}
                            onBlur={handleSaveEdit}
                            autoFocus
                            className="bg-[#101517] border border-zinc-500 rounded px-1.5 py-0.5 text-[12px] font-normal text-white w-32 focus:outline-none"
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="p-0.5 rounded bg-zinc-600 text-white hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>
                      ) : (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({
                              type: 'date',
                              eventId: event.id,
                              value: dayDisplay,
                            });
                          }}
                          className="text-[#7D8F96] font-normal text-[12.5px] truncate inline-block cursor-pointer"
                        >
                          {dayDisplay}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Event Title - "BTS WORLD TOUR 'ARIRANG'" in clean white font */}
                    <div className="w-full flex items-center min-w-0 pt-0.5">
                      {isEditingTitle ? (
                        <div
                          className="flex items-center gap-1.5 w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editing.value}
                            onChange={(e) =>
                              setEditing({ ...editing, value: e.target.value })
                            }
                            onKeyDown={handleKeyDown}
                            onBlur={handleSaveEdit}
                            autoFocus
                            className="bg-[#101517] border border-[#00D2B4] rounded px-2 py-0.5 text-[14.5px] font-normal text-white w-full focus:outline-none"
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="p-1 rounded bg-[#00D2B4] text-[#161C1C] hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                        </div>
                      ) : (
                        <h3
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({
                              type: 'title',
                              eventId: event.id,
                              value: event.title,
                            });
                          }}
                          className="text-white font-medium text-[15px] leading-snug tracking-normal truncate inline-block cursor-pointer uppercase"
                        >
                          BTS WORLD TOUR &apos;ARIRANG&apos;
                        </h3>
                      )}
                    </div>

                    {/* Line 3: Venue - "MorumBis" in gray */}
                    <div className="w-full flex items-center min-w-0">
                      {isEditingVenue ? (
                        <div
                          className="flex items-center gap-1 w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editing.value}
                            onChange={(e) =>
                              setEditing({ ...editing, value: e.target.value })
                            }
                            onKeyDown={handleKeyDown}
                            onBlur={handleSaveEdit}
                            autoFocus
                            className="bg-[#101517] border border-zinc-500 rounded px-1.5 py-0.5 text-[12.5px] font-normal text-white w-full focus:outline-none"
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="p-0.5 rounded bg-zinc-600 text-white hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>
                      ) : (
                        <p
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({
                              type: 'venue',
                              eventId: event.id,
                              value: event.venue,
                            });
                          }}
                          className="text-[#7D8F96] font-normal text-[13px] leading-none truncate inline-block cursor-pointer"
                        >
                          {event.venue || 'MorumBis'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ========================================================================= */
          /* ANTERIOR TAB - PRESERVES GROUPED EVENTS (Dia 28 e Dia 30)                 */
          /* ========================================================================= */
          <div className="space-y-6 pb-6 pt-2">
            {(Object.entries(groupedEvents) as [string, ConcertEvent[]][]).map(([monthYear, groupEvents]) => {
              const subPrimaryEventId = groupEvents[0]?.id || '';
              const isEditingSubMonth =
                editing?.type === 'monthYear' && editing.eventId === subPrimaryEventId;

              const subParts = monthYear.trim().split(/\s+/);
              const subMonthName = subParts[0] || '';
              const subYearName = subParts.slice(1).join(' ') || '';

              return (
                <section key={monthYear} className="relative">
                  {/* Sticky Month & Year Header */}
                  <div
                    className="sticky z-20 bg-[#111718] py-1.5 -mx-4 px-4 select-none mb-3"
                    style={{
                      top: 0,
                      paddingTop: 'calc(env(safe-area-inset-top, 0px) + 6px)',
                    }}
                  >
                    <div className="flex items-baseline px-0.5">
                      {isEditingSubMonth ? (
                        <div
                          className="flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editing.value}
                            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                            onKeyDown={handleKeyDown}
                            onBlur={handleSaveEdit}
                            autoFocus
                            className="bg-[#172023] border border-[#00D2B4] rounded-[6px] px-2 py-0.5 text-[15px] font-medium text-white w-36 focus:outline-none"
                          />
                          <button
                            onClick={handleSaveEdit}
                            className="p-1 rounded bg-[#00D2B4] text-[#161C1C] hover:opacity-90 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                          <button
                            onClick={() => setEditing(null)}
                            className="p-1 rounded bg-[#2A343A] text-zinc-300 hover:text-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({
                              type: 'monthYear',
                              eventId: subPrimaryEventId,
                              value: monthYear,
                            });
                          }}
                          className="cursor-pointer inline-flex items-baseline gap-1.5"
                        >
                          <h2 className="text-[16.5px] font-normal text-white tracking-tight leading-none">
                            {subMonthName}
                          </h2>
                          {subYearName && (
                            <span className="text-[16.5px] font-normal text-[#516168] leading-none">
                              {subYearName}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cards inside this month group */}
                  <div className="space-y-3">
                    {groupEvents.map((event) => {
                      const ticketCount = event.tickets.length;
                      const dayDisplay = formatDayDisplay(event);

                      const isEditingTicketCount =
                        editing?.type === 'ticketCount' && editing.eventId === event.id;
                      const isEditingDate =
                        editing?.type === 'date' && editing.eventId === event.id;
                      const isEditingTitle =
                        editing?.type === 'title' && editing.eventId === event.id;
                      const isEditingVenue =
                        editing?.type === 'venue' && editing.eventId === event.id;

                      return (
                        <div
                          key={event.id}
                          id={`event-card-${event.id}`}
                          onClick={() => {
                            if (!editing) {
                              onSelectEvent(event);
                            }
                          }}
                          className="w-full bg-[#172023] hover:bg-[#1E272B] active:scale-[0.985] rounded-[14px] overflow-hidden flex flex-row items-stretch cursor-pointer transition-all duration-150 shadow-sm select-none relative group/card"
                          style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'stretch',
                            height: '88px',
                            minHeight: '88px',
                            maxHeight: '88px',
                            borderRadius: '14px',
                            overflow: 'hidden',
                          }}
                        >
                          {/* Left Artwork */}
                          <div
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              handleTriggerImageUpload(event.id);
                            }}
                            onTouchStart={() => startLongPressImage(event.id)}
                            onTouchEnd={cancelLongPressImage}
                            onTouchCancel={cancelLongPressImage}
                            className="w-[88px] h-[88px] shrink-0 bg-[#f3f3f3] overflow-hidden relative select-none rounded-[8px]"
                            style={{
                              width: '88px',
                              height: '88px',
                              minWidth: '88px',
                              maxWidth: '88px',
                              minHeight: '88px',
                              maxHeight: '88px',
                              flexShrink: 0,
                              borderRadius: '8px',
                              overflow: 'hidden',
                            }}
                          >
                            <img
                              src={event.coverImage || '/bts-card-oficial.jpeg'}
                              alt={event.title}
                              width="88"
                              height="88"
                              className="w-full h-full object-contain block select-none pointer-events-none rounded-[8px]"
                              style={{
                                width: '88px',
                                height: '88px',
                                minWidth: '88px',
                                maxWidth: '88px',
                                minHeight: '88px',
                                maxHeight: '88px',
                                objectFit: 'contain',
                                display: 'block',
                                borderRadius: '8px',
                              }}
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (target.src.includes('.jpeg')) {
                                  target.src = '/bts-card-oficial.png';
                                } else if (target.src.includes('.png')) {
                                  target.src = '/bts-card-oficial.jpg';
                                }
                              }}
                              loading="eager"
                              decoding="async"
                            />
                          </div>

                          {/* Right Content Area */}
                          <div
                            className="flex-1 min-w-0 flex flex-col justify-center px-3.5 py-2 space-y-1"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                            }}
                          >
                            <div className="flex items-center gap-3.5 leading-none overflow-hidden">
                              {isEditingTicketCount ? (
                                <div
                                  className="flex items-center gap-1 shrink-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="text"
                                    value={editing.value}
                                    onChange={(e) =>
                                      setEditing({ ...editing, value: e.target.value })
                                    }
                                    onKeyDown={handleKeyDown}
                                    onBlur={handleSaveEdit}
                                    autoFocus
                                    className="bg-[#12171A] border border-[#00D2B4] rounded px-1.5 py-0.5 text-[12px] font-normal text-[#00D2B4] w-12 focus:outline-none text-center"
                                  />
                                  <button
                                    onClick={handleSaveEdit}
                                    className="p-0.5 rounded bg-[#00D2B4] text-[#0A1A18] hover:opacity-90 cursor-pointer"
                                  >
                                    <Check className="w-3 h-3 stroke-[2.5]" />
                                  </button>
                                </div>
                              ) : (
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditing({
                                      type: 'ticketCount',
                                      eventId: event.id,
                                      value: `${ticketCount}`,
                                    });
                                  }}
                                  className="text-[#00D2B4] font-normal text-[13px] tracking-normal shrink-0 inline-block w-fit cursor-pointer"
                                >
                                  {ticketCount === 1 ? '1 Ingresso' : `${ticketCount} Ingressos`}
                                </span>
                              )}

                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditing({
                                    type: 'date',
                                    eventId: event.id,
                                    value: dayDisplay,
                                  });
                                }}
                                className="text-[#84959E] font-normal text-[13px] truncate inline-block cursor-pointer"
                              >
                                {dayDisplay}
                              </span>
                            </div>

                            <div className="w-full flex items-center min-w-0 pt-0.5">
                              <h3
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditing({
                                    type: 'title',
                                    eventId: event.id,
                                    value: event.title,
                                  });
                                }}
                                className="text-white font-normal text-[15.5px] leading-tight tracking-normal truncate inline-block max-w-[200px] cursor-pointer uppercase"
                              >
                                {event.title}
                              </h3>
                            </div>

                            <div className="w-full flex items-center min-w-0">
                              <p
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditing({
                                    type: 'venue',
                                    eventId: event.id,
                                    value: event.venue,
                                  });
                                }}
                                className="text-[#84959E] font-normal text-[13.5px] leading-none truncate inline-block w-fit max-w-full cursor-pointer"
                              >
                                {event.venue}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

