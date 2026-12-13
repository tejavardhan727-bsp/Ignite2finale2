import React, { useMemo, useState } from 'react';
import { Download, QrCode } from 'lucide-react';
import type { FoodCoupon, ParticipantLunchCoupon, ParticipantTeam } from '../../types/portal';
import { downloadDoomFoodCouponPng, generateCouponQrMatrix } from '../../utils/qrGenerator';

interface FoodCouponsSectionProps {
  team: ParticipantTeam | null;
  coupons: FoodCoupon[];
  participantCoupons?: ParticipantLunchCoupon[];
  couponsLoading?: boolean;
  couponError?: string;
}


async function downloadParticipantLunchCoupon(coupon: ParticipantLunchCoupon): Promise<void> {
  const image = new Image();
  image.src = coupon.qrDataUrl;
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Could not prepare the coupon QR code.'));
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 650;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not create the coupon image.');

  ctx.fillStyle = '#050908';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#D8A74A';
  ctx.lineWidth = 5;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);
  ctx.fillStyle = '#00F0FF';
  ctx.font = '700 25px Arial, sans-serif';
  ctx.fillText('P.E.S. COLLEGE OF ENGINEERING · MANDYA', 70, 92);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 62px Arial, sans-serif';
  ctx.fillText('IGNITE 2.0', 70, 180);
  ctx.fillStyle = '#D8A74A';
  ctx.font = '800 34px Arial, sans-serif';
  ctx.fillText('OFFICIAL LUNCH COUPON', 70, 232);
  ctx.fillStyle = '#DEFFFE';
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('PARTICIPANT', 70, 320);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 36px Arial, sans-serif';
  ctx.fillText(coupon.participantName.slice(0, 34), 70, 370);
  ctx.fillStyle = '#DEFFFE';
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillText('FINALIST TEAM', 70, 435);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px Arial, sans-serif';
  ctx.fillText(coupon.teamName.slice(0, 34), 70, 476);
  ctx.fillStyle = '#D8A74A';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('COUPON CODE', 70, 545);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px monospace';
  ctx.fillText((coupon.couponCode || coupon.id).slice(0, 30), 70, 580);
  ctx.fillStyle = coupon.status === 'active' ? '#34D399' : '#FBBF24';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText(coupon.status.toUpperCase(), 70, 615);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(770, 115, 350, 390);
  ctx.drawImage(image, 795, 140, 300, 300);
  ctx.fillStyle = '#050908';
  ctx.font = '700 17px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN AT THE LUNCH COUNTER', 945, 475);
  ctx.textAlign = 'left';

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not export the coupon image.')), 'image/png');
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `IGNITE-2.0-Lunch-Coupon-${coupon.participantName.trim().replace(/[^a-z0-9]+/gi, '-')}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const CouponQrSvg: React.FC<{ payload: string; label: string }> = ({ payload, label }) => {
  const matrix = useMemo(() => generateCouponQrMatrix(payload), [payload]);
  const quiet = 2;
  const total = matrix.size + quiet * 2;

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={`QR code for ${label}`}
      shapeRendering="crispEdges"
      className="h-32 w-32 rounded-lg bg-[#FFFFFF] p-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.55)] sm:h-36 sm:w-36"
    >
      <rect width={total} height={total} fill="#FFFFFF" />
      {matrix.modules.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#000000"
            />
          ) : null
        )
      )}
    </svg>
  );
};

export const FoodCouponsSection: React.FC<FoodCouponsSectionProps> = ({
  team,
  coupons,
  participantCoupons,
  couponsLoading = false,
  couponError = '',
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownloadCoupon = async (coupon: FoodCoupon) => {
    if (!team || downloadingId === coupon.id) return;
    setDownloadingId(coupon.id);
    try {
      const payload = `IGNITE2.0|${coupon.participantName}|${coupon.dietType}|${coupon.couponCode}`;
      await downloadDoomFoodCouponPng({
        couponCode: coupon.couponCode,
        participantName: coupon.participantName,
        teamName: team.teamName,
        dietType: coupon.dietType,
        payload,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  if (participantCoupons !== undefined) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-[#1A7FBF]/55 bg-[#000000]/85 p-5 backdrop-blur-[2px] sm:p-6">
          <div className="font-eyebrow text-xs font-bold tracking-[0.18em] text-[#00F0FF] uppercase">IGNITE 2.0 · Individual Lunch Pass</div>
          <h3 className="mt-2 font-heading text-2xl font-semibold text-white uppercase">Your team's lunch coupons</h3>
          <p className="mt-2 font-sans text-sm leading-relaxed text-[#DEFFFE]/75">Each registered participant has a separate one-time QR coupon. Show only your own QR code at the lunch counter.</p>
        </div>
        {couponsLoading && (
          <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 p-8 text-center text-[#DEFFFE]">Loading individual lunch coupons…</div>
        )}
        {couponError && (
          <div role="alert" className="rounded-xl border border-red-500/50 bg-red-950/70 p-4 text-sm text-red-100">{couponError}</div>
        )}
        {!couponsLoading && !couponError && participantCoupons.length === 0 && (
          <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 p-8 text-center text-[#DEFFFE]">No lunch coupons are assigned to this team yet.</div>
        )}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {participantCoupons.map((coupon) => (
            <article key={coupon.id} className="flex flex-col items-center gap-4 rounded-xl border border-[#D8A74A]/65 bg-[#07120E]/95 p-5 text-center shadow-[0_14px_36px_rgba(0,0,0,0.35)] sm:flex-row sm:text-left">
              <div className="min-w-0 flex-1">
                <div className="font-eyebrow text-[10px] font-bold tracking-[0.2em] text-[#D8A74A] uppercase">IGNITE 2.0 · LUNCH COUPON</div>
                <h4 className="mt-2 break-words font-heading text-xl font-semibold text-white uppercase">{coupon.participantName}</h4>
                <p className="mt-1 text-xs text-[#DEFFFE]/65">{coupon.teamName}</p>
                <div className="mt-2 inline-flex flex-col items-start rounded-md border border-[#D8A74A]/35 bg-black/35 px-3 py-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D8A74A]">Coupon type · LUNCH</span>
                  <span className="mt-0.5 font-mono text-xs font-bold tracking-wider text-white">{coupon.couponCode || `IGN2-${coupon.id.slice(0, 8).toUpperCase()}-LNC`}</span>
                </div>
                <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${coupon.status === 'active' ? 'bg-emerald-500/15 text-emerald-300' : coupon.status === 'redeemed' ? 'bg-slate-500/20 text-slate-300' : 'bg-red-500/15 text-red-300'}`}>
                  {coupon.status === 'active' ? 'Not Redeemed' : coupon.status === 'redeemed' ? 'Redeemed' : 'Cancelled'}
                </span>
                {coupon.redeemedAt && <p className="mt-2 text-[11px] text-[#DEFFFE]/60">Redeemed {new Date(coupon.redeemedAt).toLocaleString()}</p>}
              </div>
              <div className="flex shrink-0 flex-col items-center gap-3">
                <div className="rounded-lg bg-white p-2">
                  <img src={coupon.qrDataUrl} alt={`Lunch QR for ${coupon.participantName}`} className="h-36 w-36" />
                </div>
                <button
                  type="button"
                  disabled={downloadingId === coupon.id}
                  onClick={async () => {
                    setDownloadingId(coupon.id);
                    try {
                      await downloadParticipantLunchCoupon(coupon);
                    } finally {
                      setDownloadingId(null);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D8A74A]/75 bg-black/60 px-3 py-2 text-xs font-semibold text-[#F7F5EE] transition hover:border-[#00F0FF] hover:text-[#00F0FF] disabled:cursor-wait disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {downloadingId === coupon.id ? 'Preparing…' : 'Download Coupon'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (!team || coupons.length === 0) {
    return (
      <div className="rounded-xl border border-[#3F5781]/50 bg-[#000000]/85 px-6 py-14 text-center backdrop-blur-[2px]">
        <QrCode className="mx-auto h-8 w-8 text-[#00F0FF]/70" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#FFFFFF] uppercase">
          No Lunch Coupons Issued
        </h3>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {coupons.slice(0, 4).map((coupon) => {
        const isVeg = coupon.dietType === 'Veg';
        const payload = `IGNITE2.0|${coupon.participantName}|${coupon.dietType}|${coupon.couponCode}`;
        const isBusy = downloadingId === coupon.id;

        return (
          <article
            key={coupon.id}
            className={`relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border-2 p-5 backdrop-blur-[2px] transition-colors sm:flex-row sm:items-center sm:p-6 ${
              isVeg
                ? 'border-[#16A34A]/75 bg-[#072617]/92 shadow-[0_14px_36px_rgba(22,163,74,0.22)]'
                : 'border-[#DC2626]/75 bg-[#2C0B10]/92 shadow-[0_14px_36px_rgba(220,38,38,0.22)]'
            }`}
          >
            {/* Left Details: Dr. Doom Throne Emblem + Assigned Meal Type + Participant Name + Download Coupon */}
            <div className="min-w-0 flex-1 space-y-3.5">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/image_d2d99cda.png"
                  alt="Dr. Doom Doomsday Throne"
                  className="h-12 w-10 shrink-0 rounded-md border border-[#D8A74A]/70 object-cover object-top shadow-md"
                />
                <div className="min-w-0">
                  <div className="font-eyebrow text-[10px] font-bold tracking-[0.2em] text-[#D8A74A] uppercase">
                    IGNITE 2.0 · FOOD COUPON
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-3 w-3 shrink-0 rounded-xs border ${
                        isVeg
                          ? 'border-[#4ADE80] bg-[#16A34A]'
                          : 'border-[#F87171] bg-[#DC2626]'
                      }`}
                    />
                    <span
                      className={`font-eyebrow text-xs font-bold tracking-[0.16em] uppercase ${
                        isVeg ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'
                      }`}
                    >
                      {isVeg ? 'Veg Lunch Coupon' : 'Non-Veg Lunch Coupon'}
                    </span>
                  </div>
                </div>
              </div>

              <h3 className="font-heading truncate text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
                {coupon.participantName}
              </h3>

              <div className="pt-1">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDownloadCoupon(coupon)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D8A74A]/80 bg-[#000000]/80 px-4 py-2.5 font-sans text-xs font-semibold tracking-wider text-[#F7F5EE] uppercase transition-colors hover:border-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#000000] disabled:cursor-wait disabled:opacity-60 sm:text-[13px]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBusy ? 'Preparing Coupon...' : 'Download Coupon'}</span>
                </button>
              </div>
            </div>

            {/* Right QR Matrix */}
            <div className="flex shrink-0 items-center justify-center border-t border-white/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
              <CouponQrSvg
                payload={payload}
                label={`${coupon.participantName} ${coupon.dietType} Lunch Coupon`}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
};
