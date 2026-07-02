import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api';
import type { CategoryDTO, MeDTO, MessageDTO, RequestDTO, RequestStatus, ScreenName, StarKey } from './types';

const LAST_REQUEST_KEY = 'diyar:lastRequestId';

// Where to land a returning customer (page reload, reopened tab) based on
// where their request actually is server-side — the DB is the source of
// truth, not whatever screen they happened to be on before.
function resumeScreenForStatus(status: RequestStatus): ScreenName {
  switch (status) {
    case 'new':
      return 'waiting';
    case 'assigned':
    case 'chat_opened':
    case 'awaiting_quote':
    case 'awaiting_approval':
      return 'chat';
    case 'awaiting_deposit':
      return 'payment';
    case 'in_progress':
    case 'ready_for_delivery':
    case 'awaiting_final_payment':
      return 'tracking';
    case 'delivered':
      return 'rating';
    case 'under_warranty':
    case 'closed':
      return 'warranty';
    default:
      return 'tracking';
  }
}

interface AppState {
  screen: ScreenName;
  catalog: CategoryDTO[] | null;
  me: MeDTO | null;
  selectedCategoryKey: string | null;
  selectedSubName: string | null;
  requestId: string | null;
  request: RequestDTO | null;
  messages: MessageDTO[];
  myRequests: RequestDTO[];
  input: string;
  lastBlocked: boolean;
  deliveryEntered: string;
  codeError: boolean;
  stars: Record<StarKey, number>;
  notes: string;
  error: string | null;
}

const initialState: AppState = {
  screen: 'region',
  catalog: null,
  me: null,
  selectedCategoryKey: null,
  selectedSubName: null,
  requestId: null,
  request: null,
  messages: [],
  myRequests: [],
  input: '',
  lastBlocked: false,
  deliveryEntered: '',
  codeError: false,
  stars: { quality: 5, timeliness: 5, communication: 4, matchAccuracy: 5 },
  notes: '',
  error: null,
};

export function useDiyarApp() {
  const [state, setState] = useState<AppState>(initialState);
  const patch = useCallback((p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => {
    setState((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) }));
  }, []);

  // ---- bootstrap: catalog + demo customer -----------------------------------
  useEffect(() => {
    api
      .getCatalog()
      .then((r) => patch({ catalog: r.categories }))
      .catch((e) => patch({ error: e.message }));
    api
      .getMe()
      .then((me) => patch({ me }))
      .catch((e) => patch({ error: e.message }));
  }, [patch]);

  // ---- resume in-progress request after a reload/reopen ----------------------
  // The screen the customer was on is throwaway UI state; which request
  // they're mid-flow on is not, so it's the one thing worth persisting
  // client-side. Everything else is re-derived from the server on load.
  useEffect(() => {
    const savedId = localStorage.getItem(LAST_REQUEST_KEY);
    if (!savedId) return;
    api
      .getRequest(savedId)
      .then((request) => {
        patch({ requestId: savedId, request, screen: resumeScreenForStatus(request.status) });
      })
      .catch(() => {
        localStorage.removeItem(LAST_REQUEST_KEY);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.requestId) localStorage.setItem(LAST_REQUEST_KEY, state.requestId);
    else localStorage.removeItem(LAST_REQUEST_KEY);
  }, [state.requestId]);

  const refreshRequest = useCallback(
    async (id: string) => {
      const request = await api.getRequest(id);
      patch({ request });
      return request;
    },
    [patch],
  );

  const refreshMessages = useCallback(
    async (id: string) => {
      const messages = await api.getMessages(id);
      patch({ messages });
    },
    [patch],
  );

  // ---- poll while waiting for admin to assign a specialist -------------------
  const requestIdRef = useRef(state.requestId);
  requestIdRef.current = state.requestId;

  useEffect(() => {
    if (state.screen !== 'waiting' || !state.requestId) return;
    const id = state.requestId;
    const tick = async () => {
      const r = await refreshRequest(id);
      if (r.status !== 'new') {
        patch({ screen: 'chat' });
      }
    };
    tick();
    const interval = setInterval(tick, 2500);
    return () => clearInterval(interval);
  }, [state.screen, state.requestId, refreshRequest, patch]);

  // ---- poll chat while the chat screen is open --------------------------------
  useEffect(() => {
    if (state.screen !== 'chat' || !state.requestId) return;
    const id = state.requestId;
    const tick = () => {
      refreshMessages(id);
      refreshRequest(id);
    };
    tick();
    const interval = setInterval(tick, 3000);
    return () => clearInterval(interval);
  }, [state.screen, state.requestId, refreshMessages, refreshRequest]);

  // ---- poll request status while tracking is open ------------------------------
  useEffect(() => {
    if (state.screen !== 'tracking' || !state.requestId) return;
    const id = state.requestId;
    const tick = () => refreshRequest(id);
    tick();
    const interval = setInterval(tick, 4000);
    return () => clearInterval(interval);
  }, [state.screen, state.requestId, refreshRequest]);

  // ---- navigation -------------------------------------------------------------
  const go = useCallback((screen: ScreenName) => patch({ screen }), [patch]);
  const toRegion = useCallback(() => go('region'), [go]);
  const toHome = useCallback(() => go('home'), [go]);
  const toAccount = useCallback(() => go('account'), [go]);
  const backToHome = useCallback(() => go('home'), [go]);
  const backToSub = useCallback(() => go('sub'), [go]);
  const toChat = useCallback(() => go('chat'), [go]);

  const toTracking = useCallback(() => {
    go('tracking');
  }, [go]);

  const openRequest = useCallback(
    async (id: string) => {
      patch({ requestId: id, screen: 'tracking' });
      await refreshRequest(id);
    },
    [patch, refreshRequest],
  );

  const toRequests = useCallback(async () => {
    go('requests');
    try {
      const myRequests = await api.listMyRequests();
      patch({ myRequests });
    } catch (e) {
      patch({ error: (e as Error).message });
    }
  }, [go, patch]);

  const enterRiyadh = useCallback(() => go('home'), [go]);
  const selectCat = useCallback((key: string) => patch({ selectedCategoryKey: key, screen: 'sub' }), [patch]);
  const viewPortfolio = useCallback((key: string) => patch({ selectedCategoryKey: key, screen: 'portfolio' }), [patch]);
  const selectSub = useCallback((name: string) => patch({ selectedSubName: name, screen: 'create' }), [patch]);

  // ---- request creation ----------------------------------------------------
  const submitRequest = useCallback(
    async (form: {
      description: string;
      photos: string[];
      district: string;
      measurements: string;
      needsSiteVisit: boolean;
      preferredContactTime: string;
    }) => {
      const { selectedCategoryKey, selectedSubName } = state;
      if (!selectedCategoryKey || !selectedSubName) return;
      try {
        const created = await api.createRequest({
          categoryKey: selectedCategoryKey,
          subcategoryName: selectedSubName,
          ...form,
        });
        patch({ requestId: created.id, request: created, screen: 'waiting' });
      } catch (e) {
        patch({ error: (e as Error).message });
      }
    },
    [state, patch],
  );

  // ---- chat -----------------------------------------------------------------
  const setInput = useCallback((v: string) => patch({ input: v }), [patch]);

  const send = useCallback(async () => {
    const id = requestIdRef.current;
    const text = state.input.trim();
    if (!id || !text) return;
    patch({ input: '' });
    const result = await api.sendMessage(id, text);
    patch({ lastBlocked: result.blocked });
    refreshMessages(id);
  }, [state.input, patch, refreshMessages]);

  const demoBlock = useCallback(async () => {
    const id = requestIdRef.current;
    if (!id) return;
    const result = await api.sendMessage(id, 'ممكن نكمل على الواتساب؟ رقمي 0551234567');
    patch({ lastBlocked: result.blocked });
    refreshMessages(id);
  }, [patch, refreshMessages]);

  // ---- quotation / payment / delivery ----------------------------------------
  const viewQuote = useCallback(() => go('quote'), [go]);

  const approveQuote = useCallback(async () => {
    const id = state.requestId;
    if (!id) return;
    const { request } = await api.approveQuotation(id);
    patch({ request, screen: 'payment' });
  }, [state.requestId, patch]);

  const payNow = useCallback(
    async (method: string) => {
      const id = state.requestId;
      if (!id || !state.request) return;
      const isDeposit = state.request.status === 'awaiting_deposit';
      const { request } = isDeposit ? await api.payDeposit(id, method) : await api.payFinal(id, method);
      patch({ request, screen: 'tracking' });
    },
    [state.requestId, state.request, patch],
  );

  const startFinal = useCallback(async () => {
    const id = state.requestId;
    if (!id) return;
    const request = await api.startFinalPayment(id);
    patch({ request, screen: 'payment' });
  }, [state.requestId, patch]);

  const setDelivery = useCallback((v: string) => patch({ deliveryEntered: v, codeError: false }), [patch]);

  const confirmDelivery = useCallback(async () => {
    const id = state.requestId;
    if (!id) return;
    try {
      const request = await api.confirmDelivery(id, state.deliveryEntered);
      patch({ request, screen: 'rating', deliveryEntered: '', codeError: false });
    } catch {
      patch({ codeError: true, deliveryEntered: '' });
    }
  }, [state.requestId, state.deliveryEntered, patch]);

  const setStar = useCallback((k: StarKey, v: number) => {
    setState((s) => ({ ...s, stars: { ...s.stars, [k]: v } }));
  }, []);
  const setNotes = useCallback((v: string) => patch({ notes: v }), [patch]);

  const submitRatingAction = useCallback(async () => {
    const id = state.requestId;
    if (!id) return;
    const request = await api.submitRating(id, { ...state.stars, notes: state.notes });
    patch({ request, screen: 'warranty' });
  }, [state.requestId, state.stars, state.notes, patch]);

  const openWarrantyAction = useCallback(async () => {
    const id = state.requestId;
    if (!id) return;
    await api.openWarranty(id);
    await refreshRequest(id);
  }, [state.requestId, refreshRequest]);

  return {
    state,
    actions: {
      go,
      toRegion,
      toHome,
      toAccount,
      toChat,
      toTracking,
      toRequests,
      openRequest,
      backToHome,
      backToSub,
      enterRiyadh,
      selectCat,
      viewPortfolio,
      selectSub,
      submitRequest,
      setInput,
      send,
      demoBlock,
      viewQuote,
      approveQuote,
      payNow,
      startFinal,
      setDelivery,
      confirmDelivery,
      setStar,
      setNotes,
      submitRatingAction,
      openWarrantyAction,
    },
  };
}
