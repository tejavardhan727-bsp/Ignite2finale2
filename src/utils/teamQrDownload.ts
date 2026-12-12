import { generateCouponQrMatrix } from './qrGenerator';

/** Opens an A4-ready branded team QR sheet; choose Save as PDF in the browser print dialog. */
export function downloadTeamProfileQrSheet(payload: string, teamName: string): void {
  const popup = window.open('', '_blank');
  if (!popup) { window.alert('Please allow pop-ups to download the team QR sheet.'); return; }
  const matrix = generateCouponQrMatrix(payload);
  const quiet = 4;
  const total = matrix.size + quiet * 2;
  const rects = matrix.modules.map((row, r) => row.map((dark, c) => dark ? '<rect x="' + (c + quiet) + '" y="' + (r + quiet) + '" width="1" height="1" />' : '').join('')).join('');
  const qr = '<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><g fill="#071d19">' + rects + '</g></svg>';
  const safe = (value: string) => value.replace(/[&<>\"]/g, (char) => { const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' }; return entities[char] || char; });
  const html = '<!doctype html><html><head><meta charset="utf-8"><title>IGNITE 2.0 - ' + safe(teamName) + ' QR</title>' +
    '<style>@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;width:210mm;height:297mm;background:#fff;color:#102c27;font-family:Arial,Helvetica,sans-serif}.sheet{width:210mm;height:297mm;padding:12mm 15mm 10mm;display:flex;flex-direction:column;align-items:center}.header{width:100%;height:38mm;object-fit:contain;object-position:center}.rule{width:100%;height:1px;background:#d8dfdc;margin:7mm 0 9mm}.kicker{font-size:10pt;letter-spacing:3px;font-weight:700;color:#53706a;text-transform:uppercase}h1{font-size:25pt;line-height:1.15;text-align:center;margin:4mm 0 2mm;color:#102c27}.sub{font-size:11pt;color:#63736f;margin:0;text-align:center}.qr-wrap{margin:12mm 0 7mm;padding:8mm;border:1px solid #d6dfdb;border-radius:4mm}.qr{display:block;width:88mm;height:88mm}.scan{font-size:10pt;letter-spacing:2px;font-weight:700;color:#0c6252;text-transform:uppercase;margin:0 0 3mm}.url{font-size:9pt;color:#6d7976;overflow-wrap:anywhere;text-align:center;max-width:160mm}.spacer{flex:1}.footer-rule{width:100%;height:1px;background:#d8dfdc;margin-bottom:5mm}.partner-label{font-size:8pt;letter-spacing:2.5px;color:#687772;font-weight:700;text-transform:uppercase;margin-bottom:4mm}.partners{width:100%;height:24mm;object-fit:contain;object-position:center}.note{font-size:8pt;color:#8a9692;margin-top:3mm}@media screen{body{background:#e9eeec}.sheet{margin:0 auto;background:#fff;box-shadow:0 3mm 12mm #0002}}</style></head><body>' +
    '<main class="sheet"><img class="header" src="/assets/cutouts/college_header.png" alt="PESCE and PESNEXT header"><div class="rule"></div><p class="kicker">IGNITE 2.0 · Team Profile QR</p><h1>' + safe(teamName) + '</h1><p class="sub">Scan this code to open the team profile</p><div class="qr-wrap">' + qr + '</div><p class="scan">Scan to view team profile</p><p class="url">' + safe(payload) + '</p><div class="spacer"></div><div class="footer-rule"></div><p class="partner-label">Organised in partnership with</p><img class="partners" src="/assets/cutouts/organisers_strip.png" alt="IGNITE partner and organiser logos"><p class="note">IGNITE 2.0 · P.E.S. College of Engineering, Mandya</p></main><script>window.addEventListener("load",function(){setTimeout(function(){window.print()},800)});window.addEventListener("afterprint",function(){window.close()});</script></body></html>';
  popup.document.open();
  popup.document.write(html);
  popup.document.close();
}
