import { useUi } from '../../lib/i18n/useUi';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { ShareState } from '../share/useShare';
import type { PanelsState } from '../shell/usePanels';
import type { AuthState } from './useAuth';

interface AccountActionsProps {
  panels: PanelsState;
  page: PageDataState;
  auth: AuthState;
  pro: ProState;
  share: ShareState;
}

export function AccountActions({ panels, page, auth, pro, share }: AccountActionsProps) {
  const ui = useUi();
  const { setShowCreatorModal } = panels;
  const { pagePlan } = page;
  const { authUser, handleDeleteAccount, handleSignOut } = auth;
  const { isLifetimePro, handleManagePlan } = pro;
  const { handleCopyUrl } = share;

  return (
    <div className="pt-3 border-t border-white/10 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs text-emerald-300/90 font-semibold truncate">● {authUser?.email}</div>
        </div>
        <button
          type="button"
          onClick={handleCopyUrl}
          className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-bold text-xs cursor-pointer transition shrink-0"
        >
          {ui.copyLink}
        </button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col items-start gap-1">
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="py-1 text-xs text-slate-400 hover:text-rose-300 hover:underline cursor-pointer transition"
          >
            {ui.deleteAccount}
          </button>
          {!isLifetimePro && (pagePlan === 'pro' || pagePlan === 'trial') ? (
            <button
              type="button"
              onClick={handleManagePlan}
              className="py-1 text-xs text-amber-300/85 hover:text-amber-200 hover:underline cursor-pointer transition"
            >
              {pagePlan === 'pro' ? 'Gérer ou résilier mon abonnement' : 'Revenir en version Gratuite'}
            </button>
          ) : isLifetimePro ? (
            <span className="text-xs text-amber-300/80 font-semibold">✦ Abonnement PRO à vie</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => {
            handleSignOut();
            setShowCreatorModal(false);
          }}
          className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-xs cursor-pointer transition shrink-0"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
}
