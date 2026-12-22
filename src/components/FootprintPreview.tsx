import { EdaComponentItem } from '../data/componentLibrary';

interface FootprintPreviewProps {
  item: EdaComponentItem;
}

export function generateKicadModPreview(item: EdaComponentItem): string {
  const { length, width, pitch = 1.8 } = item.dimensionsMm;
  const halfPitch = (pitch / 2).toFixed(2);
  const padW = Math.max(0.6, Math.min(2.2, width * 0.85)).toFixed(2);
  const padH = Math.max(0.6, Math.min(2.2, length * 0.35)).toFixed(2);

  return `(footprint "${item.partNumber}"
  (descr "${item.title} | ${item.specs}")
  (attr smd)
  (fp_text reference "REF**" (at 0 -${(width / 2 + 1.2).toFixed(2)}) (layer "F.SilkS"))
  (fp_text value "${item.partNumber}" (at 0 ${(width / 2 + 1.2).toFixed(2)}) (layer "F.Fab"))
  (pad "1" smd roundrect (at -${halfPitch} 0) (size ${padH} ${padW}) (layers "F.Cu" "F.Paste" "F.Mask"))
  (pad "2" smd roundrect (at ${halfPitch} 0) (size ${padH} ${padW}) (layers "F.Cu" "F.Paste" "F.Mask"))
  (model "\${KICAD8_3DMODEL_DIR}/${item.packageName}.step")
)`;
}

export function FootprintPreview({ item }: FootprintPreviewProps) {
  const { length, width, height, pitch = 2.0 } = item.dimensionsMm;
  const kind = item.footprintVisual;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          background: '#070b12',
          border: '1px solid #243247',
          borderRadius: 10,
          padding: '0.8rem',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          alignItems: 'center',
        }}
      >
        {/* 2D PCB Footprint CAD view */}
        <svg viewBox="0 0 200 130" style={{ width: '100%', height: 120, background: '#05080f', borderRadius: 8 }}>
          <defs>
            <pattern id="pcbGrid" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#132033" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="200" height="130" fill="url(#pcbGrid)" />
          {/* Courtyard */}
          <rect x="34" y="24" width="132" height="82" fill="none" stroke="#a855f7" strokeDasharray="4 3" strokeWidth="1.2" />
          {/* Silkscreen */}
          <rect x="44" y="32" width="112" height="66" fill="none" stroke="#e2e8f0" strokeWidth="1.2" />

          {(kind === 'smd2pin' || kind === 'smd_polarized' || kind === 'inductor_power') && (
            <>
              <rect x="40" y="42" width="38" height="46" rx="4" fill="#ef4444" opacity="0.88" />
              <rect x="122" y="42" width="38" height="46" rx="4" fill="#ef4444" opacity="0.88" />
              <rect x="66" y="40" width="68" height="50" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              {kind === 'smd_polarized' && (
                <>
                  <line x1="48" y1="36" x2="48" y2="94" stroke="#facc15" strokeWidth="3" />
                  <text x="48" y="20" fill="#facc15" fontSize="9" textAnchor="middle">
                    Cathode / (-)
                  </text>
                </>
              )}
              <text x="59" y="69" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">
                1
              </text>
              <text x="141" y="69" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">
                2
              </text>
            </>
          )}

          {kind === 'sot23' && (
            <>
              <rect x="48" y="36" width="24" height="18" rx="2" fill="#ef4444" opacity="0.9" />
              <rect x="48" y="76" width="24" height="18" rx="2" fill="#ef4444" opacity="0.9" />
              <rect x="128" y="56" width="24" height="18" rx="2" fill="#ef4444" opacity="0.9" />
              <rect x="68" y="40" width="64" height="50" rx="3" fill="#1e293b" stroke="#64748b" />
              <text x="60" y="49" fill="#fff" fontSize="9" textAnchor="middle">
                1
              </text>
              <text x="60" y="89" fill="#fff" fontSize="9" textAnchor="middle">
                2
              </text>
              <text x="140" y="69" fill="#fff" fontSize="9" textAnchor="middle">
                3
              </text>
            </>
          )}

          {(kind === 'to220' || kind === 'axial') && (
            <>
              <circle cx="62" cy="65" r="13" fill="#22c55e" />
              <circle cx="62" cy="65" r="6" fill="#05080f" />
              {kind === 'to220' && (
                <>
                  <circle cx="100" cy="65" r="13" fill="#22c55e" />
                  <circle cx="100" cy="65" r="6" fill="#05080f" />
                </>
              )}
              <circle cx="138" cy="65" r="13" fill="#22c55e" />
              <circle cx="138" cy="65" r="6" fill="#05080f" />
            </>
          )}

          {kind === 'to252' && (
            <>
              <rect x="44" y="34" width="62" height="62" rx="3" fill="#ef4444" opacity="0.88" />
              <rect x="126" y="38" width="28" height="18" rx="2" fill="#ef4444" opacity="0.88" />
              <rect x="126" y="74" width="28" height="18" rx="2" fill="#ef4444" opacity="0.88" />
              <text x="75" y="69" fill="#fff" fontSize="10" textAnchor="middle">
                TAB (D)
              </text>
            </>
          )}

          <text x="100" y="122" fill="#38bdf8" fontSize="9" textAnchor="middle">
            F.Cu + F.SilkS + Courtyard ({item.packageName})
          </text>
        </svg>

        {/* Isometric 3D STEP Bounding Box Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem' }}>
          <div style={{ color: '#38bdf8', fontWeight: 700 }}>3D STEP &amp; Kích thước cơ khí</div>
          <div className="mono" style={{ color: '#cfe3ff', fontSize: '0.77rem' }}>
            • Dài (L): {length} mm
            <br />• Rộng (W): {width} mm
            <br />• Cao (H): {height} mm
            <br />• Pitch tâm Pad: {pitch} mm
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
            {item.includes.symbol && <span className="badge badge-ok">Symbol</span>}
            {item.includes.footprint && <span className="badge badge-ok">Footprint</span>}
            {item.includes.model3dStep && <span className="badge badge-info">3D .STEP</span>}
            {item.includes.pcbLayoutSample && <span className="badge badge-warn">PCB Layout</span>}
          </div>
        </div>
      </div>

      <pre className="code-block" style={{ maxHeight: 170, fontSize: '0.74rem' }}>
        {generateKicadModPreview(item)}
      </pre>
    </div>
  );
}

