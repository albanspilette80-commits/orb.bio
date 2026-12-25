import { useUi } from '../../lib/i18n/useUi';
import { toSlug } from '../../lib/slug';
import type { AuthState } from './useAuth';

interface SignupFieldsProps {
  auth: AuthState;
}

export function SignupFields({ auth }: SignupFieldsProps) {
  const ui = useUi();
  const { authAccountName, setAuthAccountName, authInitials, setAuthInitials } = auth;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-2">
        <input
          type="text"
          required
          minLength={2}
          maxLength={32}
          value={authAccountName}
          onChange={(e) => setAuthAccountName(e.target.value)}
          placeholder={ui.accountName}
          className="col-span-2 px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
        <input
          type="text"
          required
          minLength={1}
          maxLength={4}
          value={authInitials}
          onChange={(e) => setAuthInitials(e.target.value.toUpperCase().slice(0, 4))}
          placeholder="Init. (4)"
          title="Initiales affichées au centre de l'étoile (1 à 4 caractères max)"
          className="px-2.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-center font-mono font-bold uppercase text-cyan-200 focus:outline-none focus:border-cyan-400"
        />
      </div>
      {authAccountName.trim().length >= 2 && (
        <div className="text-[10px] font-mono text-cyan-300/80 px-1 truncate">
          Ta page : orb.bio/
          {toSlug(authAccountName)}
        </div>
      )}
    </div>
  );
}
