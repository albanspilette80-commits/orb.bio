'use client';

import type { Dispatch, SetStateAction } from 'react';
import { useUi } from '../../lib/i18n/useUi';

export function ProTourOverlay({
  proTourStep,
  setProTourStep,
}: {
  proTourStep: number | null;
  setProTourStep: Dispatch<SetStateAction<number | null>>;
}) {
  const ui = useUi();
  return (
    <>
      {/* TUTORIEL DÉDIÉ AU PASSAGE EN ORB PRO (6 ÉTAPES CONCISES) */}
      {proTourStep !== null && (() => {
        const proSteps = [
          {
            pos: 'bottom',
            badge: 'ORB PRO Activé',
            title: 'Bienvenue dans ORB PRO !',
            body: 'Ton nom en haut est désormais encadré d’or et le badge « Propulsé par ORB » a disparu. Voici tes nouvelles fonctionnalités débloquées.',
          },
          {
            pos: 'bottom',
            badge: 'PRO 1 / 5 · Éditeur Illimité',
            title: 'Planètes illimitées, 6 liens & Galerie',
            body: 'Dans « Éditer », crée autant de planètes que tu veux, ajoute jusqu’à 6 liens (avec badges Spotify/Apple/Deezer), un bouton Pré-enregistrement et une Galerie swipeable 10 photos.',
          },
          {
            pos: 'top',
            badge: 'PRO 2 / 5 · Monétisation',
            title: 'Boutique XXL & Booking relié',
            body: 'Toute planète liée à la vente, merch ou billetterie active automatiquement ton grand bouton Boutique XXL en bas. Relie aussi ton formulaire Booking à ton email, IG ou WhatsApp.',
          },
          {
            pos: 'bottom',
            badge: 'PRO 3 / 5 · Urgence & Exclusivité',
            title: 'Compte à rebours, Pulsar & Éclipse',
            body: 'Active un Compte à rebours lumineux pour tes sorties, mets une planète en avant avec Signal Pulsar ou verrouille du contenu exclusif avec Code Secret Éclipse.',
          },
          {
            pos: 'bottom',
            badge: 'PRO 4 / 5 · Ton Étoile Pro',
            title: 'EPK Presse, Contact .vcf & Carte QR',
            body: 'Clique sur ton Étoile pour éditer ton dossier presse (EPK), personnaliser ta fiche Contact .vcf et afficher ton Carte QR en concert ou événement.',
          },
          {
            pos: 'bottom',
            badge: 'PRO 5 / 5 · Stats complètes',
            title: 'Stats 7j, Heures de pointe & Export CSV',
            body: 'Ouvre « Stats » pour voir ta tendance hebdomadaire, les créneaux horaires où ton audience clique le plus, tes inscrits Équipage et exporter tes rapports en .CSV.',
          },
        ];
        const cur = proSteps[proTourStep] || proSteps[0];
        const isLast = proTourStep === proSteps.length - 1;
        return (
          <div
            className={`fixed inset-x-0 z-50 flex justify-center px-4 pointer-events-none transition-all ${
              cur.pos === 'top' ? 'top-24' : 'bottom-5'
            }`}
          >
            <div className="pointer-events-auto w-full max-w-md rounded-3xl bg-slate-950/95 backdrop-blur-xl border border-amber-400/65 p-4 sm:p-5 shadow-[0_0_45px_rgba(245,158,11,0.3)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-[10px] font-mono uppercase tracking-wider text-amber-200 font-bold">
                  {cur.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setProTourStep(null)}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  {ui.closeX}
                </button>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-extrabold text-white">{cur.title}</h3>
                <p className="text-xs text-slate-200/90 leading-relaxed">{cur.body}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1">
                  {proSteps.map((_, idx) => (
                    <span
                      key={`pro-dot-${idx}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === proTourStep
                          ? 'w-4 bg-amber-300'
                          : idx < proTourStep
                          ? 'w-1.5 bg-amber-500/70'
                          : 'w-1.5 bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {proTourStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setProTourStep((s) => (s && s > 0 ? s - 1 : 0))}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-semibold text-slate-200 hover:border-amber-400/50 cursor-pointer transition"
                    >
                      {ui.previous}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isLast) setProTourStep(null);
                      else setProTourStep((s) => (s === null ? 0 : s + 1));
                    }}
                    className="px-4 py-1.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
                  >
                    {proTourStep === 0
                      ? 'Découvrir mes outils PRO'
                      : isLast
                      ? ui.letsGo
                      : ui.next}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </>
  );
}
