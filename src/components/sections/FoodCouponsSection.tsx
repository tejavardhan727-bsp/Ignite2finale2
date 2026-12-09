import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, QrCode, RotateCcw, ScanLine } from 'lucide-react';
import type { FoodCoupon, ParticipantTeam } from '../../types/portal';
import { buildCouponSvgDataUrl, generateCouponQrMatrix } from '../../utils/qrGenerator';

interface FoodCouponsSectionProps {
  team: ParticipantTeam | null;
  coupons: FoodCoupon[];
  onToggleRedeem: (couponId: string) => void;
  onResetCoupons: () => void;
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
      className="h-32 w-32 rounded-lg bg-[#F4F7F5] p-1"
    >
      <rect width={total} height={total} fill="#F4F7F5" />
      {matrix.modules.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#060807"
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
  onToggleRedeem,
  onResetCoupons,
}) => {
  const [memberFilter, setMemberFilter] = useState<string>('All');

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      return memberFilter === 'All' || coupon.participantId === memberFilter;
    });
  }, [coupons, memberFilter]);

  const redeemedCount = coupons.filter((c) => c.status === 'Redeemed').length;
  const availableCount = coupons.length - redeemedCount;

  const handleDownloadQr = (coupon: FoodCoupon) => {
    const payload = `IGNITE2.0|${coupon.teamId}|${coupon.participantId}|${coupon.couponCode}`;
    const dataUrl = buildCouponSvgDataUrl(payload);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${coupon.couponCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!team || coupons.length === 0) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#070909]/84 px-6 py-14 text-center backdrop-blur-[2px]">
        <QrCode className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-2xl font-semibold text-[#F2F7F4] uppercase">
          No Lunch Food Coupons Issued
        </h3>
        <p className="mx-auto mt-1.5 max-w-md font-sans text-base text-[#8E9E95]">
          Once a finalist team roster is loaded, one digital lunch coupon per member appears here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Summary & Member Filter */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <div className="font-eyebrow flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wider text-[#8D9D94] uppercase">
            <span className="tabular-nums text-emerald-300">
              {availableCount} Available
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{redeemedCount} Redeemed</span>
            <span aria-hidden="true">·</span>
            <span>{coupons.length} Lunch Coupons (1 per Member)</span>
          </div>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#B2C0B8]">
            Each registered team member receives one individual digital lunch coupon valid at the
            PESCE Hospitality Dining Hall during the 12:45 PM – 1:30 PM lunch break.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <label htmlFor="coupon-member-filter" className="text-xs text-[#8D9D94] whitespace-nowrap">
              Member
            </label>
            <select
              id="coupon-member-filter"
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              className="rounded-lg border border-white/[0.1] bg-[#060807]/60 px-3 py-2 text-xs text-[#ECF3EF] focus:border-emerald-400/50 focus:outline-none"
            >
              <option value="All">All Team Members ({coupons.length})</option>
              {team.members.slice(0, 4).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {redeemedCount > 0 && (
            <button
              type="button"
              onClick={onResetCoupons}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.12] px-4 py-2 font-sans text-[13px] font-semibold text-[#D6E2DC] whitespace-nowrap transition-colors hover:border-emerald-400/40 hover:text-emerald-200 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Redemptions
            </button>
          )}
        </div>
      </div>

      {/* 4 Lunch QR Coupon Cards Grid (2x2 on Desktop) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filteredCoupons.map((coupon) => {
          const isRedeemed = coupon.status === 'Redeemed';
          const payload = `IGNITE2.0|${coupon.teamId}|${coupon.participantId}|${coupon.couponCode}`;

          return (
            <article
              key={coupon.id}
              className={`flex flex-col justify-between gap-5 rounded-xl border p-5 transition-colors sm:flex-row sm:items-center ${
                isRedeemed
                  ? 'border-white/[0.06] bg-[#070909]/72 opacity-75 backdrop-blur-[2px]'
                  : 'border-white/[0.09] bg-[#070909]/84 backdrop-blur-[2px]'
              }`}
            >
              {/* Left Info Column */}
              <div className="min-w-0 flex-1 space-y-3">
                <div className="font-eyebrow flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="tabular-nums text-emerald-300">
                    {coupon.couponCode}
                  </span>
                  <span aria-hidden="true" className="text-white/20">
                    ·
                  </span>
                  {isRedeemed ? (
                    <span className="inline-flex items-center gap-1 text-[#92A39A]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Redeemed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                      Available for Lunch
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-heading text-2xl font-semibold text-[#F4F8F6] uppercase">
                    {coupon.mealCategory}
                  </h4>
                  <div className="mt-1 truncate font-sans text-base font-semibold text-[#D1DDD6]">
                    {coupon.participantName}
                  </div>
                  <div className="font-eyebrow mt-0.5 text-xs font-semibold text-[#83948B]">
                    {coupon.teamId} · {coupon.participantId}
                  </div>
                </div>

                <div className="space-y-1 border-t border-white/[0.07] pt-3 font-sans text-sm text-[#9AA9A1]">
                  <div>Lunch Window: {coupon.availabilityWindow}</div>
                  <div>Counter: {coupon.counterLocation}</div>
                  {isRedeemed && coupon.redeemedAt && (
                    <div className="font-eyebrow text-[11px] font-semibold text-emerald-300/80">
                      Scan logged at {coupon.redeemedAt}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleRedeem(coupon.id)}
                    className={`shrink-0 rounded-lg px-3.5 py-2 font-sans text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      isRedeemed
                        ? 'border border-white/[0.12] text-[#C8D4CE] hover:border-emerald-400/40'
                        : 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    }`}
                  >
                    {isRedeemed ? 'Restore Available' : 'Mark Redeemed'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadQr(coupon)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.1] px-3.5 py-2 font-sans text-[13px] font-semibold text-[#B8C6BE] whitespace-nowrap transition-colors hover:border-white/[0.22] hover:text-[#F2F7F4]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Save QR
                  </button>
                </div>
              </div>

              {/* Right QR Pass Matrix */}
              <div className="flex shrink-0 flex-col items-center gap-2 border-t border-white/[0.07] pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
                <div className={isRedeemed ? 'opacity-45 grayscale' : ''}>
                  <CouponQrSvg
                    payload={payload}
                    label={`${coupon.participantName} Lunch Coupon`}
                  />
                </div>
                <span className="font-eyebrow text-[11px] font-semibold tracking-wider text-[#7C8C84]">
                  {coupon.couponCode}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
