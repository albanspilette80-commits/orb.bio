import { useUi } from '../../lib/i18n/useUi';
import { pageAddress } from '../../lib/site';
import { toSlug } from '../../lib/slug';
import type { AuthState } from './useAuth';

interface SignupFieldsProps {
  auth: AuthState;
}

export function SignupFields({ auth }: SignupFieldsProps) {
  const ui = useUi();
  const { authAccountName, setAuthAccountName } = auth;

  return (
    <div className="space-y-1.5">
      <input
        type="text"
        required
        minLength={2}
        maxLength={32}
        value={authAccountName}
        onChange={(e) => setAuthAccountName(e.target.value)}
        placeholder={ui.accountName}
        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
      />
      {authAccountName.trim().length >= 2 && (
        <div className="text-xs font-mono text-cyan-300/80 px-1 truncate">
          Ta page : {pageAddress(toSlug(authAccountName))}
        </div>
      )}
    </div>
  );
}
