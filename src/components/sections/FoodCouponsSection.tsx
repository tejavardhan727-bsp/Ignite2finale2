import React, { useMemo } from 'react';
import { Download, QrCode } from 'lucide-react';
import type { FoodCoupon, ParticipantTeam } from '../../types/portal';
import { buildCouponSvgDataUrl, generateCouponQrMatrix } from '../../utils/qrGenerator';

interface FoodCouponsSectionProps {
  team: ParticipantTeam | null;
  coupons: FoodCoupon[];
  onChangeDiet: (couponId: string, dietType: 'Veg' | 'Non-Veg') => void;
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
  onChangeDiet,
}) => {
  const handleDownloadQr = (coupon: FoodCoupon) => {
    const payload = `IGNITE2.0|${coupon.participantName}|${coupon.dietType}|${coupon.couponCode}`;
    const dataUrl = buildCouponSvgDataUrl(payload);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${coupon.participantName.replace(/\s+/g, '_')}_${coupon.dietType}_Lunch_QR.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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

        return (
          <article
            key={coupon.id}
            className={`flex flex-col justify-between gap-6 rounded-xl border-2 p-6 backdrop-blur-[2px] transition-colors sm:flex-row sm:items-center ${
              isVeg
                ? 'border-[#16A34A]/70 bg-[#072617]/92 shadow-[0_14px_36px_rgba(22,163,74,0.22)]'
                : 'border-[#DC2626]/70 bg-[#2C0B10]/92 shadow-[0_14px_36px_rgba(220,38,38,0.22)]'
            }`}
          >
            {/* Left Details: Veg/Non-Veg Label + Member Name + Selector + Download QR */}
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`inline-block h-3 w-3 rounded-xs border ${
                    isVeg
                      ? 'border-[#4ADE80] bg-[#16A34A]'
                      : 'border-[#F87171] bg-[#DC2626]'
                  }`}
                />
                <span
                  className={`font-eyebrow text-xs font-bold tracking-[0.18em] uppercase ${
                    isVeg ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {isVeg ? 'Veg Lunch Coupon' : 'Non-Veg Lunch Coupon'}
                </span>
              </div>

              <h3 className="font-heading truncate text-2xl font-semibold text-[#FFFFFF] uppercase sm:text-3xl">
                {coupon.participantName}
              </h3>

              {/* Veg / Non-Veg Coupon Preference Switcher */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeDiet(coupon.id, 'Veg')}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 font-sans text-xs font-semibold transition-colors ${
                    isVeg
                      ? 'border-[#4ADE80] bg-[#16A34A] text-[#000000]'
                      : 'border-white/20 bg-black/40 text-[#DEFFFE]/75 hover:border-[#4ADE80]/60'
                  }`}
                >
                  Veg
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDiet(coupon.id, 'Non-Veg')}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 font-sans text-xs font-semibold transition-colors ${
                    !isVeg
                      ? 'border-[#F87171] bg-[#DC2626] text-[#FFFFFF]'
                      : 'border-white/20 bg-black/40 text-[#DEFFFE]/75 hover:border-[#F87171]/60'
                  }`}
                >
                  Non-Veg
                </button>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleDownloadQr(coupon)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#00F0FF]/70 bg-[#000000]/75 px-4 py-2 font-sans text-xs font-semibold tracking-wider text-[#DEFFFE] uppercase transition-colors hover:bg-[#00F0FF] hover:text-[#000000] sm:text-[13px]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download QR</span>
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
