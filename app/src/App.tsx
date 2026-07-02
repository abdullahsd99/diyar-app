import type { ReactNode } from 'react';
import { formatSar } from './data';
import { colors, fontFamily } from './theme';
import { useDiyarApp } from './useDiyarApp';
import RegionScreen from './screens/RegionScreen';
import HomeScreen from './screens/HomeScreen';
import PortfolioScreen from './screens/PortfolioScreen';
import SubcategoryScreen from './screens/SubcategoryScreen';
import CreateRequestScreen from './screens/CreateRequestScreen';
import WaitingScreen from './screens/WaitingScreen';
import ChatScreen from './screens/ChatScreen';
import QuotationScreen from './screens/QuotationScreen';
import PaymentScreen from './screens/PaymentScreen';
import TrackingScreen from './screens/TrackingScreen';
import RatingScreen from './screens/RatingScreen';
import WarrantyScreen from './screens/WarrantyScreen';
import MyRequestsScreen from './screens/MyRequestsScreen';
import AccountScreen from './screens/AccountScreen';

function Loading() {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a2937d', fontSize: 13 }}>
      ...جارٍ التحميل
    </div>
  );
}

export default function App() {
  const { state, actions } = useDiyarApp();
  const { request } = state;

  const category = state.catalog?.find((c) => c.key === state.selectedCategoryKey) || null;

  let screenEl: ReactNode = null;
  switch (state.screen) {
    case 'region':
      screenEl = <RegionScreen onEnterRiyadh={actions.enterRiyadh} />;
      break;
    case 'home':
      screenEl = (
        <HomeScreen
          catalog={state.catalog}
          onToRegion={actions.toRegion}
          onSelectCat={actions.selectCat}
          onViewPortfolio={actions.viewPortfolio}
          screen={state.screen}
          onNav={(s) => (s === 'requests' ? actions.toRequests() : actions.go(s))}
        />
      );
      break;
    case 'portfolio':
      screenEl = category ? <PortfolioScreen category={category} onBack={actions.backToHome} /> : <Loading />;
      break;
    case 'sub':
      screenEl = category ? (
        <SubcategoryScreen category={category} onBack={actions.backToHome} onSelectSub={actions.selectSub} />
      ) : (
        <Loading />
      );
      break;
    case 'create':
      screenEl = <CreateRequestScreen chosenSub={state.selectedSubName || ''} onBack={actions.backToSub} onSubmit={actions.submitRequest} />;
      break;
    case 'waiting':
      screenEl = <WaitingScreen requestNo={request?.requestNo || ''} />;
      break;
    case 'chat':
      screenEl = request ? (
        <ChatScreen
          requestNo={request.requestNo}
          curStatus={request.statusLabel}
          curThumb={request.subcategory?.imageUrl || ''}
          chat={state.messages}
          input={state.input}
          blocked={state.lastBlocked}
          onBack={actions.backToHome}
          onTrack={actions.toTracking}
          onInputChange={actions.setInput}
          onSend={actions.send}
          onDemoBlock={actions.demoBlock}
          onViewQuote={actions.viewQuote}
        />
      ) : (
        <Loading />
      );
      break;
    case 'quote':
      screenEl =
        request && request.quotation ? (
          <QuotationScreen requestNo={request.requestNo} quotation={request.quotation} onBack={actions.toChat} onApprove={actions.approveQuote} />
        ) : (
          <Loading />
        );
      break;
    case 'payment': {
      if (!request || !request.quotation) {
        screenEl = <Loading />;
        break;
      }
      const isDepositMode = request.status === 'awaiting_deposit';
      screenEl = (
        <PaymentScreen
          requestNo={request.requestNo}
          payTitle={isDepositMode ? 'دفع العربون' : 'دفع المبلغ المتبقي'}
          payAmount={formatSar(isDepositMode ? request.quotation.depositAmount : request.quotation.remainingAmount)}
          isDepositMode={isDepositMode}
          onBack={actions.toTracking}
          onPay={actions.payNow}
        />
      );
      break;
    }
    case 'tracking': {
      if (!request) {
        screenEl = <Loading />;
        break;
      }
      const finalPaid = request.payments.some((p) => p.type === 'final' && p.status === 'paid');
      screenEl = (
        <TrackingScreen
          requestNo={request.requestNo}
          curStatus={request.statusLabel}
          curThumb={request.subcategory?.imageUrl || ''}
          subLabel={`${request.subcategory?.name || ''} · ${request.category?.name || ''}`}
          statusOrder={request.statusOrder}
          si={request.statusIndex}
          needReady={request.status === 'in_progress'}
          needFinal={request.status === 'ready_for_delivery'}
          needCode={request.status === 'awaiting_final_payment' && finalPaid}
          remaining={formatSar(request.quotation?.remainingAmount || 0)}
          deliveryCode={request.deliveryCode}
          deliveryEntered={state.deliveryEntered}
          codeError={state.codeError}
          onBack={actions.toRequests}
          onChat={actions.toChat}
          onStartFinal={actions.startFinal}
          onDeliveryChange={actions.setDelivery}
          onConfirmDelivery={actions.confirmDelivery}
        />
      );
      break;
    }
    case 'rating':
      screenEl = request ? (
        <RatingScreen
          requestNo={request.requestNo}
          stars={state.stars}
          notes={state.notes}
          onSetStar={actions.setStar}
          onNotesChange={actions.setNotes}
          onBack={actions.toTracking}
          onSubmit={actions.submitRatingAction}
        />
      ) : (
        <Loading />
      );
      break;
    case 'warranty':
      screenEl = request ? (
        <WarrantyScreen requestNo={request.requestNo} warranty={request.warranty} onBack={actions.toRequests} onOpenWarranty={actions.openWarrantyAction} />
      ) : (
        <Loading />
      );
      break;
    case 'requests':
      screenEl = (
        <MyRequestsScreen
          myRequests={state.myRequests}
          screen={state.screen}
          onToHome={actions.toHome}
          onOpenRequest={actions.openRequest}
          onNav={(s) => (s === 'requests' ? actions.toRequests() : actions.go(s))}
        />
      );
      break;
    case 'account':
      screenEl = <AccountScreen me={state.me} screen={state.screen} onToHome={actions.toHome} onNav={(s) => (s === 'requests' ? actions.toRequests() : actions.go(s))} />;
      break;
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100dvh',
        width: '100%',
        background: colors.cream,
        fontFamily,
        color: colors.textDark,
        maxWidth: 480,
        margin: '0 auto',
        position: 'relative',
      }}
    >
      {screenEl}
    </div>
  );
}
