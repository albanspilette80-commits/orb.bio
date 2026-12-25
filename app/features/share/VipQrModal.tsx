'use client';

import { Dialog } from '../../components/ui/Dialog';
import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl } from '../../lib/media';

export function VipQrModal({
  handle,
  profileUrl,
  onClose,
}: {
  handle: string;
  profileUrl: string;
  onClose: () => void;
}) {
  const ui = useUi();

  return (
    <Dialog
      label={`${ui.qrCard} ${handle}`}
      onClose={onClose}
      overlayClassName="z-50 bg-black"
      className="max-w-md flex flex-col items-center text-center gap-5"
    >
      <div className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-300">
        {ui.qrCard} • ORB
      </div>
      <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
        {handle}
      </div>
      <div className="p-4 rounded-3xl bg-white shadow-[0_0_50px_rgba(0,240,255,0.45)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&color=020617&bgcolor=ffffff&margin=4&data=${encodeURIComponent(
            ensureSafeUrl(profileUrl)
          )}`}
          alt={`${ui.qrCard} ${profileUrl}`}
          width={240}
          height={240}
          className="rounded-xl block"
        />
      </div>
      <div className="font-mono text-sm text-cyan-200 font-semibold">
        {profileUrl}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 px-6 py-2.5 rounded-full bg-slate-900 border border-cyan-400/50 text-cyan-200 text-xs font-bold cursor-pointer hover:bg-slate-800 transition"
      >
        {ui.closeQrCard}
      </button>
    </Dialog>
  );
}
