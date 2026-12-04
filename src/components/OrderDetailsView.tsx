import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  Menu,
  Printer,
  Check,
  RotateCcw,
  Save,
  X,
  Calculator,
  ChevronDown,
  ChevronUp,
  Zap,
  Plus,
  Minus,
  Ticket,
  Trash2,
} from 'lucide-react';
import { TicketmasterLogo } from './TicketmasterLogo';
import { OrderItem } from '../types';
import { INITIAL_ORDER, INITIAL_ORDER_1, INITIAL_ORDER_2, INITIAL_ORDER_3, INITIAL_ORDER_4 } from '../data/mockData';

interface OrderDetailsViewProps {
  order: OrderItem;
  onBack: () => void;
  onOpenQuentroTicket: (email: string) => void;
  onOpenQuentroEmail: () => void;
  onUpdateOrder: (updatedOrder: OrderItem) => void;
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

export const OrderDetailsView: React.FC<OrderDetailsViewProps> = ({
  order,
  onBack,
  onOpenQuentroEmail,
  onUpdateOrder,
  onResetOrder,
  onReplicateOrder,
  activeOrderSlot = '1',
  onSwitchOrderSlot,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<OrderItem>({ ...order });
  const [showMoreInfo, setShowMoreInfo] = useState(true);
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [saveNotification, setSaveNotification] = useState<string | null>(null);
  const [autoLazyMode, setAutoLazyMode] = useState(false);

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

  // Sync state with order changes when not editing
  useEffect(() => {
    if (!isEditing) {
      setFormData({ ...order });
    }
  }, [order, isEditing]);

  // Save changes handler
  const handleSaveOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onUpdateOrder(formData);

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
    onUpdateOrder(defaultData);
    if (onResetOrder) onResetOrder();
    setIsEditing(false);
    setSaveNotification('Dados padrão de Sandy e Junior restaurados!');
    setTimeout(() => setSaveNotification(null), 3000);
  };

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

  // ADICIONAR MAIS 1 INGRESSO (+1) AO PEDIDO
  // Preserva exatamente a descrição de categoria (inclusive vazia "") sem forçar Meia-Entrada!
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
    const newTotal = itemsSum + calcFee + insurance;

    const updated: OrderItem = {
      ...formData,
      quantity: newItems.length,
      items: newItems,
      serviceFee: calcFee,
      totalPrice: newTotal,
    };

    syncOrderChanges(updated);
    setSaveNotification(`+1 Ingresso adicionado (${newItems.length} no pedido).`);
    setTimeout(() => setSaveNotification(null), 2800);
  };

  // REMOVER 1 INGRESSO (-1) DO PEDIDO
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
    const newTotal = itemsSum + calcFee + insurance;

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
      totalPrice: newTotal,
    };

    syncOrderChanges(updated);
    setSaveNotification(`1 ingresso removido (${newItems.length} restante).`);
    setTimeout(() => setSaveNotification(null), 2500);
  };

  // Replicar dados rapidamente para 1 slot individual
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

  // Auto calculate total and 20% service fee
  const handleTicketPriceChange = (val: number) => {
    let itemsSum = val;
    let updatedItems = formData.items;
    if (formData.items && formData.items.length > 0) {
      updatedItems = formData.items.map((it) => ({
        ...it,
        ticketPrice: val,
      }));
      itemsSum = val * formData.items.length;
    }
    const calculatedFee = itemsSum * 0.20;
    const insurance = Number(formData.insuranceFee) || 0;
    const newTotal = itemsSum + calculatedFee + insurance;

    const updated = {
      ...formData,
      ticketPrice: val,
      serviceFee: calculatedFee,
      totalPrice: newTotal,
      items: updatedItems,
    };
    syncOrderChanges(updated);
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
    const updated = {
      ...formData,
      serviceFee: calculatedFee,
      totalPrice: itemsSum + calculatedFee + insurance,
    };
    syncOrderChanges(updated);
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
    
    // Extract suffix if present (e.g., "- Meia-Entrada", "- Inteira", etc.)
    let suffix = '- Meia-Entrada';
    const dashIdx = str.indexOf('-');
    if (dashIdx !== -1) {
      suffix = str.substring(dashIdx).trim(); // includes the leading '-'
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
    onUpdateOrder(updated);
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
    onUpdateOrder(updated);
    try {
      localStorage.setItem(`tm_saved_order_details_${activeOrderSlot}`, JSON.stringify(updated));
      if (activeOrderSlot === '1') localStorage.setItem('tm_saved_order_details', JSON.stringify(updated));
    } catch {}
    setSaveNotification(`Setor atualizado: ${nextSector} (R$ ${nextTicketPrice.toFixed(2).replace('.', ',')})`);
    setTimeout(() => setSaveNotification(null), 3000);
  };

  return (
    <div className="w-full min-h-screen bg-white text-[#111827] flex flex-col relative pb-0">
      {/* iOS Overscroll Top Shield (Guarantees zero white gap when pulling down on iPhone) */}
      <div className="absolute -top-[500px] left-0 right-0 h-[500px] bg-[#1E4CD6] pointer-events-none z-50" />

      {/* ========================================================================= */}
      {/* 1. TOP HEADER - EXACT REPLICA OF IMG_8417.jpeg                            */}
      {/* Authentic Ticketmaster Blue #026cdf, < chevron + ticketmaster® + 3 Lines (≡) */}
      {/* ========================================================================= */}
        <header className="sticky top-0 z-40 w-full bg-[#1E4CD6] text-white select-none pt-[env(safe-area-inset-top,0px)] shadow-xs">
          <div className="flex h-[52px] w-full items-center justify-between px-3">
            {/* Left: < (ChevronLeft) + ticketmaster® logo */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onBack}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                title="Voltar"
              >
                <ChevronLeft className="h-6 w-6 text-white stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={onBack}
                className="focus:outline-none flex items-center cursor-pointer hover:opacity-95"
                title="Ticketmaster - Página Inicial"
              >
                <TicketmasterLogo variant="white" size="md" />
              </button>
            </div>

            {/* Right: 3 lines (Menu hamburger icon ≡ from IMG_8417.jpeg) */}
            <button
              id="order-details-menu-btn"
              type="button"
              onClick={onOpenQuentroEmail}
              className="p-1 -mr-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              title="Menu Ticketmaster (Abrir Quentro)"
            >
              <div className="flex flex-col justify-center items-end gap-[4.5px] w-[22px]">
                <span className="block h-[2.2px] w-full bg-white rounded-full" />
                <span className="block h-[2.2px] w-full bg-white rounded-full" />
                <span className="block h-[2.2px] w-full bg-white rounded-full" />
              </div>
            </button>
          </div>
        </header>

        {/* Top Notification Toast */}
        {saveNotification && (
          <div
            id="save-success-notification"
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#0f172a] text-white px-4 py-3 shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-top-3 max-w-[360px] w-[90%]"
          >
            <div className="rounded-full bg-emerald-500/20 p-1.5 text-emerald-400 shrink-0">
              <Check className="h-4 w-4 stroke-[3]" />
            </div>
            <p className="text-xs font-bold text-white leading-snug">{saveNotification}</p>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. MAIN ORDER DETAILS CANVAS                                              */}
        {/* ========================================================================= */}
        <main className="flex-1 w-full bg-white px-5 pt-6 pb-36">
          {/* SIMPLIFIED & UNIFIED EDIT PANEL (Opens when clicking "Imprimir resumo da compra") */}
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

                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-bold text-gray-700">E-mail do Quentro</label>
                      <input
                        type="email"
                        value={formData.quentroEmail || ''}
                        onChange={(e) => syncOrderChanges({ ...formData, quentroEmail: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-bold"
                        placeholder="cliente@email.com"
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

          {/* ========================================================================= */}
          {/* ORDER DETAILS SCREEN                                                      */}
          {/* ========================================================================= */}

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
                <button
                  type="button"
                  onClick={onOpenQuentroEmail}
                  className="text-[#1E4CD6] hover:underline font-normal cursor-pointer text-left"
                  title="Acessar Quentro"
                >
                  {order.status}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span>Data</span>
                <span>
                  {order.orderDate}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
  );
};
