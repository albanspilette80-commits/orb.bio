import Link from 'next/link';
import { SignupFields } from './SignupFields';
import type { AuthState } from './useAuth';

interface AuthFormProps {
  auth: AuthState;
}

export function AuthForm({ auth }: AuthFormProps) {
  const {
    handleAuthSubmit,
    emailJustConfirmed,
    authMode,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPasswordConfirm,
    setAuthPasswordConfirm,
    authLoading,
    setAuthMode,
    setShowAuthModal,
  } = auth;

  return (
    <form onSubmit={handleAuthSubmit} className="space-y-3">
      {emailJustConfirmed && authMode === 'login' && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/45 px-3 py-2 text-xs text-emerald-200 font-semibold">
          ✓ Email confirmé ! Connecte-toi pour entrer dans ton système solaire.
        </div>
      )}
      <p className="text-xs text-cyan-100/80 leading-relaxed">
        {authMode === 'forgot'
          ? 'Entre ton email pour recevoir un lien de réinitialisation de mot de passe.'
          : authMode === 'reset'
            ? 'Choisis ton nouveau mot de passe (6 caractères minimum).'
            : 'Connecte-toi pour sauvegarder automatiquement tes planètes, liens et statistiques de clics sur Supabase.'}
      </p>
      {authMode === 'signup' && <SignupFields auth={auth} />}
      {authMode !== 'reset' && (
        <input
          type="email"
          required
          value={authEmail}
          onChange={(e) => setAuthEmail(e.target.value)}
          placeholder="ton@email.com"
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      )}
      {authMode !== 'forgot' && (
        <input
          type="password"
          required
          minLength={6}
          value={authPassword}
          onChange={(e) => setAuthPassword(e.target.value)}
          placeholder={
            authMode === 'reset' ? 'Nouveau mot de passe (6+ caractères)' : 'Mot de passe (6+ caractères)'
          }
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      )}
      {authMode === 'signup' && (
        <div className="space-y-1">
          <input
            type="password"
            required
            minLength={6}
            value={authPasswordConfirm}
            onChange={(e) => setAuthPasswordConfirm(e.target.value)}
            placeholder="Confirmer le mot de passe"
            className={`w-full px-3 py-2 rounded-xl bg-slate-900 border text-xs text-white focus:outline-none ${
              authPasswordConfirm && authPassword !== authPasswordConfirm
                ? 'border-rose-400 focus:border-rose-400'
                : 'border-cyan-500/30 focus:border-cyan-400'
            }`}
          />
          {authPasswordConfirm && authPassword !== authPasswordConfirm && (
            <p className="text-[11px] text-rose-300 px-1">Les mots de passe ne correspondent pas.</p>
          )}
        </div>
      )}
      <button
        type="submit"
        disabled={authLoading}
        className="w-full py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition disabled:opacity-50"
      >
        {authLoading
          ? 'Chargement...'
          : authMode === 'login'
            ? 'Se connecter'
            : authMode === 'forgot'
              ? 'Envoyer le lien'
              : authMode === 'reset'
                ? 'Enregistrer le mot de passe'
                : 'Créer mon compte'}
      </button>
      {authMode === 'login' && (
        <button
          type="button"
          onClick={() => setAuthMode('forgot')}
          className="w-full text-center text-[11px] text-slate-300 hover:text-cyan-200 hover:underline cursor-pointer"
        >
          Mot de passe oublié ?
        </button>
      )}
      {authMode === 'signup' && <SignupFields auth={auth} />}
      {authMode !== 'reset' && (
        <button
          type="button"
          onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))}
          className="w-full text-center text-[11px] text-cyan-300 hover:underline cursor-pointer"
        >
          {authMode === 'login' ? 'Pas encore de compte ? Créer un compte' : 'Retour à la connexion'}
        </button>
      )}
      <div className="pt-1 text-center">
        <Link
          href="/legal"
          onClick={() => setShowAuthModal(false)}
          className="text-[10px] text-slate-400 hover:text-cyan-200 hover:underline"
        >
          Mentions légales · Confidentialité (RGPD) · CGU
        </Link>
      </div>
    </form>
  );
}
