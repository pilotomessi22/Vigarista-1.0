import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
  Printer,
  Check,
  RotateCcw,
  Save,
  Calculator,
  ChevronDown,
  ChevronUp,
  Zap,
  Loader2,
  Bell,
  User,
  RefreshCw,
  Plus,
  Minus,
  Ticket,
  Trash2,
} from 'lucide-react';
import { OrderItem } from '../types';
import { TicketmasterLogo } from './TicketmasterLogo';
import { QuentroLogo } from './QuentroLogo';
import { INITIAL_ORDER_1, INITIAL_ORDER_2, INITIAL_ORDER_3, INITIAL_ORDER_4 } from '../data/mockData';

interface QuentroEmailViewProps {
  order: OrderItem;
  initialEmail: string;
  onSubmitEmail: (email: string) => void;
  onOpenTicket?: () => void;
  onBack: () => void;
  onOpenMenu?: () => void;
  onUpdateOrder?: (updatedOrder: OrderItem) => void;
  onResetOrder?: () => void;
  onReplicateOrder?: (
    fieldsToCopy: {
      attendeeName?: string;
      attendeeCpf?: string;
      attendeeCategory?: string;
      sector?: string;
      quentroEmail?: string;
      eventName?: string;
      location?: string;
      orderDate?: string;
      ticketPrice?: number;
      serviceFee?: number;
      totalPrice?: number;
      paymentMethod?: string;
      cloneAll?: OrderItem;
    },
    targetSlots: Array<'1' | '2' | '3' | '4'>
  ) => void;
  activeOrderSlot?: '1' | '2' | '3' | '4';
  onSwitchOrderSlot?: (slot: '1' | '2' | '3' | '4') => void;
}

export const QuentroEmailView: React.FC<QuentroEmailViewProps> = ({
  order,
  initialEmail: _initialEmail,
  onSubmitEmail,
  onOpenTicket,
  onBack,
  onOpenMenu,
  onUpdateOrder,
  onResetOrder,
  onReplicateOrder,
  activeOrderSlot = '1',
  onSwitchOrderSlot,
}) => {
  // Email input and view states
  const [email, setEmail] = useState(_initialEmail || order.quentroEmail || '');
  const [isFocused, setIsFocused] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showProblemModal, setShowProblemModal] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Cooldown & Confirmation state
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCooldownLoading, setIsCooldownLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState(_initialEmail || order.quentroEmail || '');

  // Keep email in sync with order prop or active slot
  useEffect(() => {
    const current = order.quentroEmail ?? _initialEmail ?? '';
    setEmail(current);
    setSubmittedEmail(current);
    if (!current) {
      setIsSubmitted(false);
    }
  }, [order.quentroEmail, _initialEmail, activeOrderSlot]);

  // Edit mode & details state
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<OrderItem>({ ...order });
  const [showMoreInfo, setShowMoreInfo] = useState(true);
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [saveNotification, setSaveNotification] = useState<string | null>(null);

  const [autoLazyMode, setAutoLazyMode] = useState(false);

  // Sync state with order changes when not editing
  useEffect(() => {
    if (!isEditing) {
      setFormData({ ...order });
    }
  }, [order, isEditing]);

  const handleEmailChange = (newVal: string) => {
    setEmail(newVal);
    setFormData((prev) => ({ ...prev, quentroEmail: newVal }));
    if (onUpdateOrder) {
      onUpdateOrder({ ...order, quentroEmail: newVal });
    }
    if (validationError) setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalEmail = email.trim();
    if (!finalEmail) {
      setValidationError('Por favor, informe seu e-mail para continuar.');
      return;
    }
    setValidationError(null);

    // Save to order state immediately
    if (onUpdateOrder) {
      onUpdateOrder({ ...order, quentroEmail: finalEmail });
    }
    onSubmitEmail(finalEmail);

    // Realistic Cooldown to prevent artificial/instant transition
    setIsCooldownLoading(true);

    setTimeout(() => {
      setIsCooldownLoading(false);
      setSubmittedEmail(finalEmail);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2000);
  };

  const handleEditEmail = () => {
    setIsSubmitted(false);
    setEmail(submittedEmail || email);
  };

  const clearInput = () => {
    setEmail('');
    setSubmittedEmail('');
    setIsSubmitted(false);
    setFormData((prev) => ({ ...prev, quentroEmail: '' }));
    if (onUpdateOrder) {
      onUpdateOrder({ ...order, quentroEmail: '' });
    }
    onSubmitEmail('');
  };

  const [moreInfoMap, setMoreInfoMap] = useState<Record<number, boolean>>({});

  const toggleMoreInfo = (idx: number) => {
    setMoreInfoMap((prev) => ({
      ...prev,
      [idx]: !(prev[idx] ?? showMoreInfo),
    }));
  };

  const ticketItems = useMemo(() => {
    if (order.items && order.items.length > 0) {
      return order.items;
    }
    return [
      {
        sector: order.sector,
        ticketPrice: order.ticketPrice,
        attendeeName: order.attendeeName,
        attendeeCategory: order.attendeeCategory,
        attendeeCpf: order.attendeeCpf,
      },
    ];
  }, [order]);

  // Quick 1-click Modo Preguiça (Replicar para Todos os 4 Ingressos)
  const handleQuickReplicateAll = () => {
    const firstItem = formData.items && formData.items.length > 0 ? formData.items[0] : undefined;
    const currentAttendeeName = firstItem?.attendeeName ?? formData.attendeeName;
    const currentAttendeeCpf = firstItem?.attendeeCpf ?? formData.attendeeCpf;
    const currentCategory = firstItem?.attendeeCategory ?? formData.attendeeCategory ?? '';
    const currentSector = firstItem?.sector ?? formData.sector;
    const currentEmail = formData.quentroEmail;

    const fieldsToCopy = {
      attendeeName: currentAttendeeName,
      attendeeCpf: currentAttendeeCpf,
      attendeeCategory: currentCategory,
      sector: currentSector,
      quentroEmail: currentEmail,
    };

    const targetSlots: Array<'1' | '2' | '3' | '4'> = ['1', '2', '3', '4'];

    if (onReplicateOrder) {
      onReplicateOrder(fieldsToCopy, targetSlots);
    } else {
      const slotsMap: Record<'1' | '2' | '3' | '4', string> = {
        '1': 'tm_saved_order_details_1',
        '2': 'tm_saved_order_details_2',
        '3': 'tm_saved_order_details_3',
        '4': 'tm_saved_order_details_4',
      };

      targetSlots.forEach((slot) => {
        try {
          const saved = localStorage.getItem(slotsMap[slot]);
          if (saved) {
            const parsed = JSON.parse(saved);
            let updatedItems = parsed.items;
            if (updatedItems && updatedItems.length > 0) {
              updatedItems = updatedItems.map((it: any) => ({
                ...it,
                attendeeName: currentAttendeeName,
                attendeeCpf: currentAttendeeCpf,
                attendeeCategory: currentCategory,
                sector: currentSector,
              }));
            }
            const updated = {
              ...parsed,
              ...fieldsToCopy,
              items: updatedItems,
            };
            localStorage.setItem(slotsMap[slot], JSON.stringify(updated));
            if (slot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      });
    }

    setSaveNotification('Modo Preguiça: dados replicados para todos os 4 ingressos!');
    setTimeout(() => setSaveNotification(null), 3500);
  };

  // Helper to sync changes immediately to parent and local storage
  const syncOrderChanges = (updated: OrderItem) => {
    setFormData(updated);
    if (onUpdateOrder) {
      onUpdateOrder(updated);
    }
  };

  // Get editable ticket array safely preserving empty strings ("" is valid!)
  const getEditableItems = (source: OrderItem = formData) => {
    if (source.items && source.items.length > 0) {
      return [...source.items];
    }
    return [
      {
        attendeeName: source.attendeeName ?? '',
        attendeeCpf: source.attendeeCpf ?? '',
        sector: source.sector ?? 'Cadeira Inferior - Inteira',
        ticketPrice: Number(source.ticketPrice) || 0,
        attendeeCategory: source.attendeeCategory ?? '',
      },
    ];
  };

  // Adjust category automatically ONLY when switching from default Meia/Estudante <-> Inteira;
  // NEVER overwrite an intentionally cleared ("") description!
  const syncCategoryWithSectorIfDefault = (currentCategory: string, newSector: string): string => {
    const trimmed = (currentCategory ?? '').trim();
    if (trimmed === '') return '';
    const isDefaultMeia = /^(meia-entrada|estudantes)/i.test(trimmed);
    const isDefaultInteira = /^inteira$/i.test(trimmed);
    if (/inteira/i.test(newSector) && isDefaultMeia) {
      return 'Inteira';
    }
    if (/meia/i.test(newSector) && isDefaultInteira) {
      return 'Meia-Entrada';
    }
    return currentCategory;
  };

  // Individual ticket item handlers (unified for 1 or N tickets)
  const handleItemAttendeeNameChange = (index: number, val: string) => {
    const baseItems = getEditableItems();
    baseItems[index] = { ...baseItems[index], attendeeName: val };
    const updated: OrderItem = {
      ...formData,
      attendeeName: index === 0 ? val : formData.attendeeName,
      items: baseItems.length > 1 ? baseItems : undefined,
    };
    syncOrderChanges(updated);

    if (autoLazyMode && index === 0 && onReplicateOrder) {
      onReplicateOrder({ attendeeName: val }, ['1', '2', '3', '4']);
    }
  };

  const handleItemAttendeeCpfChange = (index: number, val: string) => {
    const baseItems = getEditableItems();
    baseItems[index] = { ...baseItems[index], attendeeCpf: val };
    const updated: OrderItem = {
      ...formData,
      attendeeCpf: index === 0 ? val : formData.attendeeCpf,
      items: baseItems.length > 1 ? baseItems : undefined,
    };
    syncOrderChanges(updated);

    if (autoLazyMode && index === 0 && onReplicateOrder) {
      onReplicateOrder({ attendeeCpf: val }, ['1', '2', '3', '4']);
    }
  };

  const handleItemSectorChange = (index: number, val: string) => {
    const baseItems = getEditableItems();
    const nextCategory = syncCategoryWithSectorIfDefault(
      baseItems[index]?.attendeeCategory ?? formData.attendeeCategory ?? '',
      val
    );
    baseItems[index] = {
      ...baseItems[index],
      sector: val,
      attendeeCategory: nextCategory,
    };
    const updated: OrderItem = {
      ...formData,
      sector: index === 0 ? val : formData.sector,
      attendeeCategory: index === 0 ? nextCategory : formData.attendeeCategory,
      items: baseItems.length > 1 ? baseItems : undefined,
    };
    syncOrderChanges(updated);
  };

  const handleItemCategoryChange = (index: number, val: string) => {
    const baseItems = getEditableItems();
    baseItems[index] = { ...baseItems[index], attendeeCategory: val };
    const updated: OrderItem = {
      ...formData,
      attendeeCategory: index === 0 ? val : formData.attendeeCategory,
      items: baseItems.length > 1 ? baseItems : undefined,
    };
    syncOrderChanges(updated);
  };

  const handleItemPriceChange = (index: number, val: number) => {
    const baseItems = getEditableItems();
    baseItems[index] = { ...baseItems[index], ticketPrice: val };
    const itemsSum = baseItems.reduce((acc, curr) => acc + (Number(curr.ticketPrice) || 0), 0);
    const calcFee = itemsSum * 0.20;
    const insurance = Number(formData.insuranceFee) || 0;
    const updated: OrderItem = {
      ...formData,
      ticketPrice: index === 0 ? val : formData.ticketPrice,
      items: baseItems.length > 1 ? baseItems : undefined,
      serviceFee: calcFee,
      totalPrice: itemsSum + calcFee + insurance,
    };
    syncOrderChanges(updated);
  };

  const handleAddTicket = () => {
    const baseItems = getEditableItems();
    const lastItem = baseItems[baseItems.length - 1];
    const nextIndex = baseItems.length + 1;
    const inheritedName = lastItem?.attendeeName ?? formData.attendeeName ?? '';
    const inheritedCategory = lastItem?.attendeeCategory ?? formData.attendeeCategory ?? '';
    const basePrice = Number(lastItem?.ticketPrice ?? formData.ticketPrice) || 0;

    const newItem = {
      attendeeName: inheritedName ? `${inheritedName.replace(/\s*\(\d+\)$/, '')} (${nextIndex})` : `Titular ${nextIndex}`,
      attendeeCpf: lastItem?.attendeeCpf ?? formData.attendeeCpf ?? '',
      sector: lastItem?.sector ?? formData.sector ?? 'Cadeira Inferior - Inteira',
      ticketPrice: basePrice,
      attendeeCategory: inheritedCategory,
    };

    const newItems = [...baseItems, newItem];
    const itemsSum = newItems.reduce((acc, curr) => acc + (Number(curr.ticketPrice) || 0), 0);
    const calcFee = itemsSum * 0.20;
    const insurance = Number(formData.insuranceFee) || 0;

    const updated: OrderItem = {
      ...formData,
      quantity: newItems.length,
      items: newItems,
      serviceFee: calcFee,
      totalPrice: itemsSum + calcFee + insurance,
    };

    syncOrderChanges(updated);
    setSaveNotification(`+1 Ingresso adicionado (${newItems.length} no pedido).`);
    setTimeout(() => setSaveNotification(null), 2800);
  };

  const handleRemoveTicket = (indexToRemove?: number) => {
    const baseItems = getEditableItems();
    if (baseItems.length <= 1) {
      setSaveNotification('O pedido precisa ter no mínimo 1 ingresso.');
      setTimeout(() => setSaveNotification(null), 2500);
      return;
    }

    const targetIdx = typeof indexToRemove === 'number' ? indexToRemove : baseItems.length - 1;
    const newItems = baseItems.filter((_, idx) => idx !== targetIdx);
    const itemsSum = newItems.reduce((acc, curr) => acc + (Number(curr.ticketPrice) || 0), 0);
    const calcFee = itemsSum * 0.20;
    const insurance = Number(formData.insuranceFee) || 0;
    const remainingFirst = newItems[0];

    const updated: OrderItem = {
      ...formData,
      quantity: newItems.length,
      items: newItems.length === 1 ? undefined : newItems,
      attendeeName: remainingFirst?.attendeeName ?? formData.attendeeName,
      attendeeCpf: remainingFirst?.attendeeCpf ?? formData.attendeeCpf,
      attendeeCategory: remainingFirst?.attendeeCategory ?? formData.attendeeCategory ?? '',
      sector: remainingFirst?.sector ?? formData.sector,
      ticketPrice: remainingFirst?.ticketPrice ?? formData.ticketPrice,
      serviceFee: calcFee,
      totalPrice: itemsSum + calcFee + insurance,
    };

    syncOrderChanges(updated);
    setSaveNotification(`1 ingresso removido (${newItems.length} restante).`);
    setTimeout(() => setSaveNotification(null), 2500);
  };

  const handleReplicateToSingleSlot = (targetSlot: '1' | '2' | '3' | '4') => {
    const firstItem = formData.items && formData.items.length > 0 ? formData.items[0] : undefined;
    const currentAttendeeName = firstItem?.attendeeName ?? formData.attendeeName;
    const currentAttendeeCpf = firstItem?.attendeeCpf ?? formData.attendeeCpf;
    const currentCategory = firstItem?.attendeeCategory ?? formData.attendeeCategory ?? '';
    const currentSector = firstItem?.sector ?? formData.sector;

    const fieldsToCopy = {
      attendeeName: currentAttendeeName,
      attendeeCpf: currentAttendeeCpf,
      attendeeCategory: currentCategory,
      sector: currentSector,
      quentroEmail: formData.quentroEmail,
    };

    if (onReplicateOrder) {
      onReplicateOrder(fieldsToCopy, [targetSlot]);
    } else {
      const slotsMap: Record<'1' | '2' | '3' | '4', string> = {
        '1': 'tm_saved_order_details_1',
        '2': 'tm_saved_order_details_2',
        '3': 'tm_saved_order_details_3',
        '4': 'tm_saved_order_details_4',
      };
      try {
        const saved = localStorage.getItem(slotsMap[targetSlot]);
        if (saved) {
          const parsed = JSON.parse(saved);
          let updatedItems = parsed.items;
          if (updatedItems && updatedItems.length > 0) {
            updatedItems = updatedItems.map((it: any) => ({
              ...it,
              attendeeName: currentAttendeeName,
              attendeeCpf: currentAttendeeCpf,
              attendeeCategory: currentCategory,
              sector: currentSector,
            }));
          }
          const updated = {
            ...parsed,
            ...fieldsToCopy,
            items: updatedItems,
          };
          localStorage.setItem(slotsMap[targetSlot], JSON.stringify(updated));
          if (targetSlot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(updated));
        }
      } catch (e) {
        console.error(e);
      }
    }

    setSaveNotification(`Dados replicados para o Ingresso 0${targetSlot}!`);
    setTimeout(() => setSaveNotification(null), 3000);
  };

  const handleAutoCalculateTotal = () => {
    let itemsSum = 0;
    if (formData.items && formData.items.length > 0) {
      itemsSum = formData.items.reduce((sum, it) => sum + (Number(it.ticketPrice) || 0), 0);
    } else {
      itemsSum = Number(formData.ticketPrice) || 0;
    }
    const calculatedFee = itemsSum * 0.20;
    const insurance = Number(formData.insuranceFee) || 0;
    syncOrderChanges({
      ...formData,
      serviceFee: calculatedFee,
      totalPrice: itemsSum + calculatedFee + insurance,
    });
  };

  // Save changes handler
  const handleSaveOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onUpdateOrder) onUpdateOrder(formData);

    try {
      localStorage.setItem(`tm_saved_order_details_${activeOrderSlot}`, JSON.stringify(formData));
      if (activeOrderSlot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(formData));
    } catch (err) {
      console.error(err);
    }

    setSaveNotification(`Alterações salvas no Ingresso 0${activeOrderSlot}!`);
    setIsEditing(false);
    setTimeout(() => setSaveNotification(null), 3200);
  };

  // Helper to get exact sector price based on modality (Meia vs Inteira)
  const getSectorPrice = (sectorName: string): number => {
    const isInteira = /inteira/i.test(sectorName);
    if (/pista\s*premium/i.test(sectorName)) {
      return isInteira ? 690 : 345;
    }
    if (/pista/i.test(sectorName)) {
      return isInteira ? 390 : 195;
    }
    if (/superior/i.test(sectorName)) {
      return isInteira ? 350 : 365;
    }
    if (/inferior/i.test(sectorName)) {
      return isInteira ? 590 : 295;
    }
    return isInteira ? 390 : 195;
  };

  // Helper to toggle sector string seamlessly through available sectors
  const toggleSectorStr = (str: string) => {
    if (!str) return 'Pista - Meia-Entrada';

    let suffix = '- Meia-Entrada';
    const dashIdx = str.indexOf('-');
    if (dashIdx !== -1) {
      suffix = str.substring(dashIdx).trim();
    } else if (/meia/i.test(str)) {
      suffix = '- Meia-Entrada';
    } else if (/inteira/i.test(str)) {
      suffix = '- Inteira';
    }

    if (/superior/i.test(str)) {
      return `Pista ${suffix}`.trim();
    } else if (/pista\s*premium/i.test(str)) {
      return `Cadeira Superior ${suffix}`.trim();
    } else if (/pista/i.test(str)) {
      return `Cadeira Inferior ${suffix}`.trim();
    } else if (/inferior/i.test(str)) {
      return `Pista Premium ${suffix}`.trim();
    }
    return `Cadeira Superior ${suffix}`.trim();
  };

  // Hidden quick toggles for date and sector
  const handleToggleDate = () => {
    let current = order.location || '';
    let next = current;
    if (current.includes('03/07/2027')) {
      next = current.replace('03/07/2027', '04/07/2027');
    } else if (current.includes('04/07/2027')) {
      next = current.replace('04/07/2027', '03/07/2027');
    } else {
      const dateMatch = current.match(/\d{2}\/\d{2}\/\d{4}/);
      if (dateMatch) {
        next = current.replace(dateMatch[0], '03/07/2027');
      } else {
        next = `${current} - 03/07/2027`;
      }
    }
    const updated = { ...order, location: next };
    setFormData(updated);
    if (onUpdateOrder) onUpdateOrder(updated);
    try {
      localStorage.setItem(`tm_saved_order_details_${activeOrderSlot}`, JSON.stringify(updated));
      if (activeOrderSlot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(updated));
    } catch {}
    setSaveNotification(`Data atualizada: ${next}`);
    setTimeout(() => setSaveNotification(null), 3000);
  };

  const handleToggleSector = () => {
    const nextSector = toggleSectorStr(order.sector);
    const nextTicketPrice = getSectorPrice(nextSector);
    const nextMainCategory = syncCategoryWithSectorIfDefault(order.attendeeCategory ?? '', nextSector);

    let updatedItems = order.items;
    let nextServiceFee = 0;
    let nextTotalPrice = 0;

    if (order.items && order.items.length > 0) {
      updatedItems = order.items.map((it) => {
        const itemNextSector = toggleSectorStr(it.sector);
        const itemNextPrice = getSectorPrice(itemNextSector);
        const itemNextCategory = syncCategoryWithSectorIfDefault(it.attendeeCategory ?? '', itemNextSector);
        return {
          ...it,
          sector: itemNextSector,
          ticketPrice: itemNextPrice,
          attendeeCategory: itemNextCategory,
        };
      });
      const itemsSum = updatedItems.reduce((sum, it) => sum + (Number(it.ticketPrice) || 0), 0);
      nextServiceFee = itemsSum * 0.20;
      const insurance = Number(order.insuranceFee) || 0;
      nextTotalPrice = itemsSum + nextServiceFee + insurance;
    } else {
      nextServiceFee = nextTicketPrice * 0.20;
      const insurance = Number(order.insuranceFee) || 0;
      nextTotalPrice = nextTicketPrice + nextServiceFee + insurance;
    }

    const updated: OrderItem = {
      ...order,
      sector: nextSector,
      attendeeCategory: nextMainCategory,
      ticketPrice: nextTicketPrice,
      serviceFee: nextServiceFee,
      totalPrice: nextTotalPrice,
      items: updatedItems,
    };
    setFormData(updated);
    if (onUpdateOrder) onUpdateOrder(updated);
    try {
      localStorage.setItem(`tm_saved_order_details_${activeOrderSlot}`, JSON.stringify(updated));
      if (activeOrderSlot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(updated));
    } catch {}
    setSaveNotification(`Setor atualizado: ${nextSector} (R$ ${nextTicketPrice.toFixed(2).replace('.', ',')})`);
    setTimeout(() => setSaveNotification(null), 3000);
  };

  // Cancel edit handler
  const handleCancelEdit = () => {
    setFormData({ ...order });
    setIsEditing(false);
  };

  // Reset to original data
  const handleResetToDefault = () => {
    let defaultData = INITIAL_ORDER_1;
    if (activeOrderSlot === '2') defaultData = INITIAL_ORDER_2;
    else if (activeOrderSlot === '3') defaultData = INITIAL_ORDER_3;
    else if (activeOrderSlot === '4') defaultData = INITIAL_ORDER_4;

    setFormData({ ...defaultData });
    if (onUpdateOrder) onUpdateOrder(defaultData);
    if (onResetOrder) onResetOrder();
    setIsEditing(false);
    setSaveNotification('Dados padrão de Sandy e Junior restaurados!');
    setTimeout(() => setSaveNotification(null), 3000);
  };

  const eventTitle = (order.eventName || 'SANDY E JUNIOR | SÃO PAULO').toUpperCase();

  return (
    <div
      id="quentro-email-screen"
      className="min-h-screen bg-white text-[#111827] flex flex-col pb-28 selection:bg-[#00e5bb] selection:text-black relative"
    >
      {/* iOS Overscroll Top Shield (Guarantees zero white gap when pulling down on iPhone) */}
      <div className="absolute -top-[500px] left-0 right-0 h-[500px] bg-[#1E4CD6] pointer-events-none z-50" />

      {/* ========================================================================= */}
      {/* 1. TICKETMASTER BLUE HEADER - EXACT REPLICA OF SCREENSHOT                 */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 w-full bg-[#1E4CD6] text-white select-none pt-[env(safe-area-inset-top,0px)] shadow-xs">
        <div className="w-full px-4 h-[50px] flex items-center justify-between">
          {/* Left: ticketmaster logo */}
          <button
            type="button"
            onClick={isSubmitted ? handleEditEmail : onBack}
            className="focus:outline-none flex items-center cursor-pointer hover:opacity-95"
            title="Ticketmaster"
          >
            <TicketmasterLogo variant="white" size="md" />
          </button>

          {/* Right: Hamburger menu icon (3 white lines) */}
          <button
            id="quentro-menu-btn"
            type="button"
            onClick={onOpenMenu || onBack}
            className="p-1 -mr-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
            title="Menu"
          >
            <div className="flex flex-col justify-center items-end gap-[4.5px] w-[22px]">
              <span className="block h-[2.2px] w-full bg-white rounded-full" />
              <span className="block h-[2.2px] w-full bg-white rounded-full" />
              <span className="block h-[2.2px] w-full bg-white rounded-full" />
            </div>
          </button>
        </div>

        {/* Second row: Meus pedidos (centered) */}
        <div className="w-full pb-3.5 pt-0.5 flex items-center justify-center">
          <span className="text-[15px] font-medium tracking-normal text-white">
            Meus pedidos
          </span>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. SUB HEADER: < Voltar | SANDY E JUNIOR | SÃO PAULO                      */}
      {/* ========================================================================= */}
      <div className="w-full bg-white border-b border-gray-200/80 shadow-xs select-none">
        <div className="flex h-[52px] w-full items-center px-4 max-w-lg mx-auto">
          {/* Left: < Voltar */}
          <button
            type="button"
            id="quentro-email-back-btn"
            onClick={isSubmitted ? handleEditEmail : onBack}
            className="flex items-center gap-2 text-black hover:opacity-80 active:scale-98 transition-all cursor-pointer py-2 pl-0.5 pr-2 shrink-0"
          >
            <ChevronLeft className="h-[20px] w-[20px] text-black stroke-[2.4]" />
            <span className="text-[15px] font-normal tracking-normal text-black font-sans">Voltar</span>
          </button>

          {/* Vertical Divider */}
          <div className="h-6 w-[1px] bg-[#e2e8f0] mx-3 shrink-0" />

          {/* Right/Title: SANDY E JUNIOR | SÃO PAULO */}
          <div className="flex-1 min-w-0 pr-1">
            <h1
              className="text-[14px] sm:text-[15px] font-medium tracking-[0.03em] text-black truncate uppercase font-sans leading-none"
              title={eventTitle}
            >
              {eventTitle}
            </h1>
          </div>
        </div>
      </div>

      {/* Top Notification Toast */}
      {saveNotification && (
        <div
          id="save-success-notification-quentro"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#0f172a] text-white px-4 py-3 shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-top-3 max-w-[360px] w-[90%]"
        >
          <div className="rounded-full bg-emerald-500/20 p-1.5 text-emerald-400 shrink-0">
            <Check className="h-4 w-4 stroke-[3]" />
          </div>
          <p className="text-xs font-bold text-white leading-snug">{saveNotification}</p>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. APPROVAL STATUS BAR: Aprovado (Soft Mint / Emerald Gradient)            */}
      {/* ========================================================================= */}
      <div className="w-full bg-gradient-to-r from-[#7ad8b4] via-[#68cfb0] to-[#5ec6a7] text-[#0d3427] h-[72px] flex items-center justify-center shrink-0 shadow-inner">
        <span className="text-[21px] font-bold tracking-tight text-[#0d3427]">
          Aprovado
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN QUENTRO EMAIL CARD SECTION                                        */}
      {/* ========================================================================= */}
      <section className="w-full bg-[#0b131b] px-3.5 pt-4 pb-28 sm:pb-36 min-h-[calc(100vh-140px)] flex flex-col justify-start relative">
        {/* Floating Dark Slate Card */}
        <div className="w-full max-w-[420px] mx-auto rounded-3xl bg-[#14202b] border border-[#1e2d3b]/90 pt-5 px-5 sm:px-6 pb-8 shadow-2xl relative">
          
          {/* Top Row: Quentro Logo (left) | Como funciona o Quentro? (right) */}
          <div className="flex items-center justify-between pb-4 border-b border-[#223344]/60">
            <div className="flex items-center cursor-default select-none">
              <QuentroLogo size="md" />
            </div>

            <button
              id="quentro-help-link"
              type="button"
              onClick={() => setShowHelpModal(true)}
              className="text-[13px] font-normal text-[#9ca3af] hover:text-white transition-colors cursor-pointer"
            >
              Como funciona o Quentro?
            </button>
          </div>

          {!isSubmitted ? (
            /* EMAIL INPUT VIEW */
            <div>
              {/* Big Headline */}
              <div className="space-y-2 pt-6 pb-6">
                <h2 className="text-[23px] sm:text-[25px] font-bold text-white tracking-tight leading-[1.2]">
                  Digite seu e-mail de usuário<br />Quentro.
                </h2>
                <p className="text-[14px] sm:text-[14.5px] text-[#9ca3af] font-normal leading-relaxed pt-1">
                  Se você não possui um nome de usuário<br className="hidden sm:inline" /> Quentro, insira seu e-mail pessoal.
                </p>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <div
                    className={`w-full rounded-xl bg-[#091017] px-4 py-4 flex items-center justify-between transition-all border ${
                      email.toLowerCase().includes('.com')
                        ? 'border-[#00e5bb] shadow-[0_0_10px_rgba(0,229,187,0.25)]'
                        : isFocused
                        ? 'border-gray-500'
                        : 'border-transparent'
                    }`}
                  >
                    <input
                      id="quentro-email-input"
                      type="email"
                      value={email}
                      disabled={isCooldownLoading}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      onFocus={() => {
                        setIsFocused(true);
                        window.dispatchEvent(new CustomEvent('hide-bottom-nav'));
                      }}
                      onBlur={() => {
                        setIsFocused(false);
                        window.dispatchEvent(new CustomEvent('show-bottom-nav'));
                      }}
                      placeholder="Endereço de e-mail"
                      autoCapitalize="none"
                      autoCorrect="off"
                      required
                      className="w-full bg-transparent text-[15px] font-normal text-white placeholder-[#64748b] focus:outline-none tracking-normal disabled:opacity-50"
                    />

                    {/* Verification icon or Clear button */}
                    {email.toLowerCase().includes('.com') ? (
                      <button
                        id="quentro-email-verified-icon"
                        type="button"
                        onClick={() => {
                          if (!isCooldownLoading) {
                            clearInput();
                            if (validationError) setValidationError(null);
                          }
                        }}
                        className="ml-2 text-[#00e5bb] hover:text-[#00e5bb]/80 p-1 flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                        title="E-mail verificado (clique para limpar)"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#00e5bb]" />
                      </button>
                    ) : email.length > 0 ? (
                      <button
                        id="quentro-clear-input-btn"
                        type="button"
                        onClick={() => {
                          if (!isCooldownLoading) {
                            clearInput();
                            if (validationError) setValidationError(null);
                          }
                        }}
                        className="ml-2 text-gray-500 hover:text-gray-300 p-1 cursor-pointer shrink-0 transition-colors"
                        title="Limpar campo"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>

                  {validationError && (
                    <p className="text-xs text-rose-400 font-medium pl-1">
                      {validationError}
                    </p>
                  )}
                </div>

                {/* Action Button: Continuar > with Cooldown Loader */}
                <button
                  id="quentro-submit-continue-btn"
                  type="submit"
                  disabled={isCooldownLoading}
                  className={`w-full flex items-center justify-between rounded-xl bg-white hover:bg-gray-100 text-black px-4 py-3.5 font-medium text-[15.5px] transition-all shadow-sm ${
                    isCooldownLoading
                      ? 'cursor-wait opacity-90'
                      : 'cursor-pointer active:scale-[0.99] group'
                  }`}
                >
                  {isCooldownLoading ? (
                    <div className="flex items-center gap-2.5">
                      <Loader2 className="h-4 w-4 text-black animate-spin" />
                      <span className="font-bold text-black text-[15px]">Verificando no Quentro...</span>
                    </div>
                  ) : (
                    <span className="font-bold text-black text-[15.5px]">Continuar</span>
                  )}
                  <div className="w-7 h-7 rounded-full bg-[#e2e8f0] flex items-center justify-center shrink-0">
                    <ChevronRight className="h-4 w-4 text-gray-800 stroke-[2.5]" />
                  </div>
                </button>
              </form>
            </div>
          ) : (
            /* CONFIRMED SCREEN (EXACT MATCH TO IMG_8531.png) */
            <div className="pt-4 pb-2 animate-in fade-in duration-500">
              {/* Headline */}
              <h2 className="text-[20px] sm:text-[22px] font-extrabold text-white text-center leading-snug">
                Seus ingressos já estão no Quentro.
              </h2>

              {/* Subtitle with entered email */}
              <div className="text-[13.5px] sm:text-[14px] text-[#9ca3af] text-center leading-relaxed mt-2.5 mb-6">
                <p>Baixe Quentro no seu celular e faça login</p>
                <p className="mt-0.5">
                  com{' '}
                  <button
                    type="button"
                    onClick={handleEditEmail}
                    className="text-[#00e5bb] hover:underline font-semibold cursor-pointer inline-flex items-center gap-1"
                    title="Clique para alterar e-mail"
                  >
                    <span>{submittedEmail}</span>
                  </button>
                </p>
              </div>

              {/* Smartphone Mockup (Centerpiece from IMG_8531.png) */}
              <div className="w-full flex justify-center items-center py-1">
                <div
                  onClick={() => (onOpenTicket ? onOpenTicket() : setShowProblemModal(true))}
                  className="w-[240px] sm:w-[250px] bg-[#101720] rounded-[28px] p-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.65)] border-2 border-[#2b394a]/90 relative overflow-hidden group cursor-pointer transition-transform hover:scale-[1.02]"
                  title="Clique para visualizar o ingresso digital"
                >
                  {/* Top Speaker and Camera Bezel */}
                  <div className="w-full flex items-center justify-center gap-1.5 pb-2 pt-0.5">
                    <div className="w-10 h-1 bg-[#233142] rounded-full" />
                    <div className="w-1.5 h-1.5 bg-[#1a2533] rounded-full" />
                  </div>

                  {/* Inner Phone Screen */}
                  <div className="w-full bg-[#0d141c] rounded-[20px] p-3 text-white border border-white/5">
                    {/* Header Bar */}
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                      <span className="text-[12px] font-bold text-white tracking-tight">Ingressos</span>
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <Bell className="w-3 h-3" />
                        <User className="w-3 h-3" />
                      </div>
                    </div>

                    {/* Tabs: Próximos (Active) / Anteriores */}
                    <div className="flex bg-[#16212d] rounded-lg p-0.5 mt-2 mb-2.5">
                      <div className="flex-1 bg-white text-gray-950 font-bold text-[9.5px] py-1 text-center rounded-md shadow-xs">
                        Próximos
                      </div>
                      <div className="flex-1 text-gray-400 font-medium text-[9.5px] py-1 text-center">
                        Anteriores
                      </div>
                    </div>

                    {/* Section: Julho */}
                    <div className="text-[8.5px] uppercase tracking-wider text-gray-400 font-bold mb-1.5 pl-0.5 text-left">
                      Julho
                    </div>

                    {/* Ticket 1: Coral / Orange (03) */}
                    <div className="bg-[#172330] rounded-xl p-2 border border-white/5 flex items-center gap-2 mb-1.5 text-left">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#ff5722] to-[#f4511e] flex flex-col items-center justify-center text-white shrink-0 shadow-xs">
                        <span className="text-[11px] font-black leading-none">03</span>
                        <span className="text-[6.5px] font-bold tracking-tight opacity-90 uppercase">JUL</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] font-bold text-white truncate leading-tight">
                          {order.eventName || 'Sandy e Junior | São Paulo'}
                        </p>
                        <p className="text-[8px] text-gray-400 truncate leading-tight mt-0.5">
                          {order.sector || order.location || 'Nubank Parque'}
                        </p>
                        <span className="text-[7.5px] text-[#00e5bb] font-semibold mt-0.5 inline-block">
                          {ticketItems.length} {ticketItems.length > 1 ? 'Ingressos' : 'Ingresso'}
                        </span>
                      </div>
                    </div>

                    {/* Ticket 2: Purple (04) */}
                    <div className="bg-[#172330] rounded-xl p-2 border border-white/5 flex items-center gap-2 text-left opacity-90">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#7c3aed] flex flex-col items-center justify-center text-white shrink-0 shadow-xs">
                        <span className="text-[11px] font-black leading-none">04</span>
                        <span className="text-[6.5px] font-bold tracking-tight opacity-90 uppercase">JUL</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] font-bold text-white truncate leading-tight">
                          {order.eventName || 'Sandy e Junior | São Paulo'}
                        </p>
                        <p className="text-[8px] text-gray-400 truncate leading-tight mt-0.5">
                          {order.location || 'Nubank Parque - São Paulo'}
                        </p>
                        <span className="text-[7.5px] text-[#00e5bb] font-semibold mt-0.5 inline-block">
                          1 Ingresso
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Link (Exact from IMG_8531.png) */}
              <div className="mt-5 text-center">
                <button
                  id="quentro-problem-link"
                  type="button"
                  onClick={() => setShowProblemModal(true)}
                  className="text-[#00e5bb] hover:text-[#00e5bb]/80 text-[13px] sm:text-[14px] font-medium transition-colors cursor-pointer"
                >
                  Ocorreu algum problema com seus ingressos?
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Problem Assistance Modal */}
      {showProblemModal && (
        <div
          id="quentro-problem-modal-backdrop"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-[#1a232e] border border-[#2b394a] rounded-2xl w-full max-w-sm p-5 text-white shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-base text-white">Ajuda com Ingressos</h3>
              <button
                type="button"
                onClick={() => setShowProblemModal(false)}
                className="text-gray-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Seus ingressos estão vinculados ao e-mail{' '}
              <strong className="text-[#00e5bb] break-all">{submittedEmail}</strong>.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowProblemModal(false);
                  handleEditEmail();
                }}
                className="w-full flex items-center justify-between bg-[#111822] hover:bg-[#16212e] p-3 rounded-xl border border-white/10 text-left text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <span>Alterar endereço de e-mail</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>

              {onOpenTicket && (
                <button
                  type="button"
                  onClick={() => {
                    setShowProblemModal(false);
                    onOpenTicket();
                  }}
                  className="w-full flex items-center justify-between bg-[#00e5bb]/15 hover:bg-[#00e5bb]/25 p-3 rounded-xl border border-[#00e5bb]/30 text-left text-xs font-semibold text-[#00e5bb] transition-colors cursor-pointer"
                >
                  <span>Ver ingresso digital no navegador (QR Code)</span>
                  <ChevronRight className="w-4 h-4 text-[#00e5bb]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowProblemModal(false);
                  setSaveNotification(`E-mail reenviado com sucesso para ${submittedEmail}!`);
                  setTimeout(() => setSaveNotification(null), 3000);
                }}
                className="w-full flex items-center justify-between bg-[#111822] hover:bg-[#16212e] p-3 rounded-xl border border-white/10 text-left text-xs font-semibold text-gray-300 transition-colors cursor-pointer"
              >
                <span>Reenviar e-mail de acesso</span>
                <RefreshCw className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowProblemModal(false)}
              className="w-full py-2.5 text-center text-xs font-bold text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. EMBEDDED COMPLETE ORDER DETAILS SECTION (PURE WHITE BACKGROUND)        */}
      {/* ========================================================================= */}
      <section className="w-full bg-white text-[#111827] px-5 pt-10 pb-16 border-t border-gray-100 shadow-xs">
        {/* SIMPLIFIED & UNIFIED EDIT PANEL (Appears when clicking "Imprimir resumo da compra") */}
        {isEditing && (
          <div className="mb-6 rounded-2xl border-2 border-[#1E4CD6] bg-slate-50 p-4 shadow-md animate-in fade-in space-y-4">
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 gap-2">
              <div>
                <h2 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                  <span>Editar Pedido</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#1E4CD6] text-white text-[10px] font-bold">
                    Ingresso 0{activeOrderSlot}
                  </span>
                </h2>
                <p className="text-[11px] text-gray-500">
                  Edite titular, setor, descrição ou adicione ingressos.
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Fechar
                </button>

                <button
                  type="button"
                  onClick={handleSaveOrder}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-black text-white shadow transition-all active:scale-95 flex items-center gap-1 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Salvar</span>
                </button>
              </div>
            </div>

            {/* 1. Trocar Ingresso (01 a 04) */}
            {onSwitchOrderSlot && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-gray-600 block">
                  Trocar ingresso ativo:
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['1', '2', '3', '4'] as const).map((slotNum) => {
                    const isActive = activeOrderSlot === slotNum;
                    return (
                      <button
                        key={slotNum}
                        type="button"
                        onClick={() => onSwitchOrderSlot(slotNum)}
                        className={`py-2 px-1 rounded-xl text-center font-bold text-xs transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#1E4CD6] text-white shadow-sm'
                            : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-200'
                        }`}
                      >
                        Ingresso 0{slotNum}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. MODO PREGUIÇA ÚNICO E SIMPLIFICADO */}
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="h-7 w-7 rounded-lg bg-amber-500 text-white flex items-center justify-center text-xs font-black shrink-0">
                    ⚡
                  </span>
                  <div>
                    <p className="text-xs font-black text-amber-950">Modo Preguiça</p>
                    <p className="text-[10.5px] text-amber-800">
                      Copia titular, CPF, setor e categoria para os outros ingressos.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleQuickReplicateAll}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shadow-xs transition-all active:scale-95 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Zap className="h-3.5 w-3.5 fill-amber-200" />
                  <span>Replicar para Todos</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/80 text-[11px]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-bold text-amber-950">
                  <input
                    type="checkbox"
                    checked={autoLazyMode}
                    onChange={(e) => setAutoLazyMode(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500 h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Auto-replicar Nome e CPF ao digitar</span>
                </label>

                <div className="flex items-center gap-1">
                  {(['1', '2', '3', '4'] as const).map((slotNum) => (
                    <button
                      key={slotNum}
                      type="button"
                      onClick={() => handleReplicateToSingleSlot(slotNum)}
                      disabled={activeOrderSlot === slotNum}
                      className={`px-2 py-0.5 rounded-md font-bold text-[11px] border transition-colors cursor-pointer ${
                        activeOrderSlot === slotNum
                          ? 'bg-amber-200/60 text-amber-700 border-amber-300 opacity-60 cursor-default'
                          : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-100'
                      }`}
                      title={`Copiar apenas para Ingresso 0${slotNum}`}
                    >
                      0{slotNum}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. INGRESSOS DO PEDIDO (+1 / -1 e Edição Direta Unificada) */}
            <div className="space-y-3">
              <div className="rounded-xl bg-white border border-blue-200 p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-[#1E4CD6] text-white flex items-center justify-center shrink-0">
                    <Ticket className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-gray-900 block">
                      Ingressos ({getEditableItems().length})
                    </span>
                    <span className="text-[10.5px] text-gray-500">
                      Total atualiza automaticamente
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRemoveTicket()}
                    disabled={getEditableItems().length <= 1}
                    className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>-1</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddTicket}
                    className="px-3 py-1.5 rounded-lg bg-[#1E4CD6] hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+1 Ingresso</span>
                  </button>
                </div>
              </div>

              {getEditableItems().map((item, idx) => (
                <div key={idx} className="p-3 bg-white border border-gray-200 rounded-xl space-y-2.5 shadow-2xs">
                  <div className="font-extrabold text-[#1E4CD6] text-xs flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="flex items-center gap-1.5">
                      <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      Ingresso #{idx + 1}
                    </span>
                    {getEditableItems().length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTicket(idx)}
                        className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center gap-1 px-2 py-0.5 rounded hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-700">Nome do Titular</label>
                      <input
                        type="text"
                        value={item.attendeeName}
                        onChange={(e) => handleItemAttendeeNameChange(idx, e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        placeholder="Ex: Kiara Feitosa"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-700">CPF do Titular</label>
                      <input
                        type="text"
                        value={item.attendeeCpf}
                        onChange={(e) => handleItemAttendeeCpfChange(idx, e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        placeholder="000.000.000-00"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-700">Setor e Tipo</label>
                      <input
                        type="text"
                        value={item.sector}
                        onChange={(e) => handleItemSectorChange(idx, e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        placeholder="Ex: Cadeira Inferior - Inteira"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-700">Valor Unitário (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={item.ticketPrice}
                        onChange={(e) => handleItemPriceChange(idx, parseFloat(e.target.value) || 0)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-gray-700">
                          Descrição da Categoria (opcional)
                        </label>
                        {item.attendeeCategory && item.attendeeCategory.trim() !== '' && (
                          <button
                            type="button"
                            onClick={() => handleItemCategoryChange(idx, '')}
                            className="text-[10.5px] font-bold text-red-600 hover:underline cursor-pointer"
                          >
                            Apagar descrição
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={item.attendeeCategory}
                        onChange={(e) => handleItemCategoryChange(idx, e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-medium focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        placeholder="Sem descrição (deixe vazio para ocultar)"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* 4. Dados Gerais do Pedido (Colapsável) */}
              <div className="pt-1 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowMoreFields(!showMoreFields)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E4CD6] hover:text-blue-800 transition-colors py-1 cursor-pointer"
                >
                  {showMoreFields ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Ocultar dados do pedido
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      + Dados do evento, pedido, valores e pagamento
                    </>
                  )}
                </button>
              </div>

              {showMoreFields && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1 bg-white p-3 rounded-xl border border-gray-200">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Número do Pedido</label>
                    <input
                      type="text"
                      value={formData.orderNumber}
                      onChange={(e) => syncOrderChanges({ ...formData, orderNumber: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="72536526"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Subtítulo do Evento</label>
                    <input
                      type="text"
                      value={formData.eventName}
                      onChange={(e) => syncOrderChanges({ ...formData, eventName: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="Sandy e Junior | São Paulo"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-gray-700">Evento, Local e Data (Linha Principal)</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => syncOrderChanges({ ...formData, location: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="Sandy e Junior - Nubank Parque - 03/07/2027"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Taxa de Serviço (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.serviceFee}
                      onChange={(e) =>
                        syncOrderChanges({ ...formData, serviceFee: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-gray-700">Valor Total (R$)</label>
                      <button
                        type="button"
                        onClick={handleAutoCalculateTotal}
                        className="text-[10px] text-blue-600 hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
                      >
                        <Calculator className="h-3 w-3" />
                        Calcular 20%
                      </button>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.totalPrice}
                      onChange={(e) =>
                        syncOrderChanges({ ...formData, totalPrice: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">ID do Pagamento</label>
                    <input
                      type="text"
                      value={formData.paymentNumber}
                      onChange={(e) => syncOrderChanges({ ...formData, paymentNumber: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="37325851"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Meio de Pagamento</label>
                    <input
                      type="text"
                      value={formData.paymentMethod}
                      onChange={(e) => syncOrderChanges({ ...formData, paymentMethod: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="pix"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Status</label>
                    <input
                      type="text"
                      value={formData.status}
                      onChange={(e) => syncOrderChanges({ ...formData, status: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold text-[#1E4CD6]"
                      placeholder="Aprovado"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Data e Hora</label>
                    <input
                      type="text"
                      value={formData.orderDate}
                      onChange={(e) => syncOrderChanges({ ...formData, orderDate: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                      placeholder="08/04/2026 10:37"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={handleResetToDefault}
                className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-red-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restaurar padrão</span>
              </button>

              <button
                type="button"
                onClick={handleSaveOrder}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-black text-white shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        )}

        {/* Section 1: Order Number & Tour Title */}
        <div>
          <h1 className="text-[17px] font-semibold text-gray-950 tracking-tight leading-snug">
            Detalhes do pedido: #{order.orderNumber}
          </h1>
          <p className="mt-1 text-[13px] font-normal uppercase tracking-wide text-[#8c94a0]">
            {order.eventName}
          </p>
        </div>

        {/* Section 2: Event Name & Date Line */}
        <div className="mt-6">
          <h2
            onClick={handleToggleDate}
            className="text-[15px] font-semibold text-gray-950 tracking-tight cursor-pointer select-none active:opacity-70 transition-opacity"
            title="Clique para alternar a data do show"
          >
            {order.location}
          </h2>
        </div>

        {/* Section 3 & 4: Sector, Price & Attendee Box for each ticket */}
        {ticketItems.map((item, idx) => {
          const isInfoOpen = moreInfoMap[idx] ?? showMoreInfo;
          const hasCategory = Boolean(item.attendeeCategory && item.attendeeCategory.trim() !== '');
          return (
            <React.Fragment key={idx}>
              <div className="mt-3.5 flex items-start justify-between text-[14.5px] text-gray-900 leading-snug font-normal">
                <div className="pr-3 max-w-[70%]">
                  <span
                    onClick={handleToggleSector}
                    className="cursor-pointer select-none active:opacity-70 transition-opacity inline-block"
                    title="Clique para alternar o setor (Cadeira Superior / Pista / Cadeira Inferior / Pista Premium)"
                  >
                    {item.sector}
                  </span>
                </div>
                <div className="text-right shrink-0 font-normal leading-tight">
                  <div>R$</div>
                  <div>{item.ticketPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                </div>
              </div>

              <div className="mt-4 rounded-[4px] bg-[#f0f3f7] p-3.5 px-4">
                <div className="flex items-center justify-between text-[14.5px]">
                  <span className="text-gray-900 font-normal">
                    {item.attendeeName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMoreInfo(idx)}
                    className="text-[13.5px] font-normal text-[#1E4CD6] hover:underline cursor-pointer"
                  >
                    + Informação
                  </button>
                </div>

                {isInfoOpen && (
                  <div className="mt-3 space-y-2.5">
                    {hasCategory && (
                      <p className="text-[13.5px] font-semibold text-gray-950 leading-snug">
                        {item.attendeeCategory}
                      </p>
                    )}

                    <p className="text-[13.5px] text-gray-900 font-normal">
                      CPF: {item.attendeeCpf}
                    </p>
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {/* Section 5: Serviços (Clean whitespace spacing, no dividers) */}
        <div className="mt-7">
          <h3 className="text-[15px] font-semibold text-gray-950">
            Serviços
          </h3>
          {order.insuranceFee ? (
            <div className="mt-3 flex items-center justify-between text-[14.5px] text-gray-900 font-normal">
              <span>Ingresso Seguro</span>
              <span>
                R$ {order.insuranceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          ) : null}
          <div className="mt-3 flex items-center justify-between text-[14.5px] text-gray-900 font-normal">
            <span>Taxa de serviço</span>
            <span>
              R$ {order.serviceFee.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Section 6: Total */}
        <div className="mt-5 flex items-center justify-between text-[15px]">
          <span className="text-gray-900 font-normal">
            Total
          </span>
          <span className="font-semibold text-gray-950 text-[16.5px]">
            R$ {order.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* Section 7: Imprimir resumo da compra (Opens edit mode on click) */}
        <div className="mt-7">
          <button
            id="order-print-receipt-btn"
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 text-[14px] font-normal text-[#1E4CD6] hover:underline cursor-pointer"
            title="Imprimir resumo da compra (Clique para editar o comprovante)"
          >
            <Printer className="h-[15px] w-[15px] text-[#1E4CD6] stroke-[2]" />
            <span>Imprimir resumo da compra</span>
          </button>
        </div>

        {/* Section 8: Detalhes do pagamento */}
        <div className="mt-9">
          <h3 className="text-[15px] font-semibold text-gray-950">
            Detalhes do pagamento #{order.paymentNumber}
          </h3>
          <p className="mt-1 text-[14px] text-[#8c94a0] font-normal">
            Meio de pagamento: {order.paymentMethod}
          </p>

          <div className="mt-5 space-y-3.5 text-[15px] text-gray-900 font-normal">
            <div className="flex items-center justify-between">
              <span>Valor</span>
              <span>
                R$ {order.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Status</span>
              <span className="text-[#1E4CD6] font-normal">
                {order.status}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Data</span>
              <span>
                {order.orderDate}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* MODAL: Como funciona o Quentro?                                           */}
      {/* ========================================================================= */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#22262d] border border-gray-700 p-6 text-white shadow-2xl space-y-4 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black text-white">Quentro</span>
                <span className="text-[11px] bg-[#00e5bb]/20 text-[#00e5bb] font-bold px-2 py-0.5 rounded-full">
                  Oficial
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="rounded-full bg-gray-800 p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13.5px] text-gray-300 leading-relaxed">
              <p>
                <strong className="text-white">O que é o Quentro?</strong>
                <br />
                É a carteira digital oficial e segura adotada pela Ticketmaster para emitir e armazenar ingressos 100% digitais.
              </p>
              <p>
                <strong className="text-white">Como eu recebo meu ingresso?</strong>
                <br />
                Basta inserir o e-mail cadastrado na sua conta Quentro (ou seu e-mail pessoal). Seu ingresso fica vinculado automaticamente.
              </p>
              <p>
                <strong className="text-white">QR Code Antifraude:</strong>
                <br />
                O código na tela é dinâmico e renovado a cada 15 segundos, impedindo capturas de tela fraudulentas e garantindo entrada segura e offline no estádio.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full rounded-2xl bg-[#00e5bb] py-3 text-center text-sm font-bold text-black hover:bg-[#00c9a4] transition-colors cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
