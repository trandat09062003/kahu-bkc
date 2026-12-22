import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  FileArchive,
  FolderSync,
  Lock,
  Package,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Unlock,
  X,
} from 'lucide-react';
import {
  buildExternalResourceLinks,
  CATEGORY_META,
  ComponentCategory,
  EdaComponentItem,
  EdaFormat,
  FootprintVisualType,
  STARTER_COMPONENTS,
  StorageProvider,
} from '../data/componentLibrary';
import { FootprintPreview } from './FootprintPreview';

const LS_ITEMS_KEY = 'kahubkc_eda_library_v3';
const LS_CREDITS_KEY = 'edgeforge_download_credits_v1';
const LS_CONTRIB_COUNT_KEY = 'edgeforge_contrib_count_v1';
const LS_STRICT_GATE_KEY = 'edgeforge_strict_gate_v1';

const API_BASE = import.meta.env.VITE_LIBRARY_API_URL as string | undefined;

function detectProvider(url: string): StorageProvider | null {
  const lower = url.trim().toLowerCase();
  if (lower.includes('drive.google.com') || lower.includes('docs.google.com')) return 'Google Drive';
  if (lower.includes('1drv.ms') || lower.includes('onedrive.live.com') || lower.includes('sharepoint.com')) return 'OneDrive';
  if (lower.includes('snapeda.com') || lower.includes('snapmagic.com')) return 'SnapMagic';
  if (lower.includes('gitlab.com')) return 'KiCad GitLab';
  if (lower.includes('github.com')) return 'GitHub';
  return null;
}

function isValidHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('./') || trimmed.startsWith('/')) return true;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function LibraryVault() {
  const [items, setItems] = useState<EdaComponentItem[]>(() => {
    try {
      const raw = localStorage.getItem(LS_ITEMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EdaComponentItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore invalid cache
    }
    return STARTER_COMPONENTS;
  });

  const [strictGate, setStrictGate] = useState<boolean>(() => {
    const saved = localStorage.getItem(LS_STRICT_GATE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [credits, setCredits] = useState<number>(() => {
    const saved = localStorage.getItem(LS_CREDITS_KEY);
    return saved !== null ? Number(saved) || 0 : 1;
  });

  const [contribCount, setContribCount] = useState<number>(() => {
    const saved = localStorage.getItem(LS_CONTRIB_COUNT_KEY);
    return saved !== null ? Number(saved) || 0 : 0;
  });

  const [category, setCategory] = useState<ComponentCategory | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<EdaFormat | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(STARTER_COMPONENTS[0].id);

  // Modals & Owner edit
  const [uploadOpen, setUploadOpen] = useState(false);
  const [ownerMode, setOwnerMode] = useState(false);
  const [editingUrlId, setEditingUrlId] = useState<string | null>(null);
  const [editingUrlValue, setEditingUrlValue] = useState('');
  const [editingBuyUrlValue, setEditingBuyUrlValue] = useState('');
  const [editingPriceValue, setEditingPriceValue] = useState('');
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  // Contribute Form state
  const [newPart, setNewPart] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ComponentCategory>('mosfet');
  const [newPackage, setNewPackage] = useState('SOT-23-3');
  const [newVisual, setNewVisual] = useState<FootprintVisualType>('sot23');
  const [newSpecs, setNewSpecs] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newBuyUrl, setNewBuyUrl] = useState('');
  const [newContributor, setNewContributor] = useState('');
  const [newFormats, setNewFormats] = useState<EdaFormat[]>(['KiCad', 'Altium']);
  const [incSymbol, setIncSymbol] = useState(true);
  const [incFootprint, setIncFootprint] = useState(true);
  const [inc3d, setInc3d] = useState(true);
  const [incPcb, setIncPcb] = useState(false);
  const [detectedFilesInfo, setDetectedFilesInfo] = useState<string>('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_ITEMS_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(LS_CREDITS_KEY, String(credits));
  }, [credits]);

  useEffect(() => {
    localStorage.setItem(LS_CONTRIB_COUNT_KEY, String(contribCount));
  }, [contribCount]);

  useEffect(() => {
    localStorage.setItem(LS_STRICT_GATE_KEY, String(strictGate));
  }, [strictGate]);

  useEffect(() => {
    if (!API_BASE) return;
    fetch(`${API_BASE.replace(/\/$/, '')}/api/components`)
      .then((r) => (r.ok ? r.json() : null))
      .then((remote: EdaComponentItem[] | null) => {
        if (Array.isArray(remote) && remote.length > 0) {
          setItems(remote);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (type: 'ok' | 'warn', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3800);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length };
    for (const c of Object.keys(CATEGORY_META)) counts[c] = 0;
    for (const item of items) counts[item.category] = (counts[item.category] || 0) + 1;
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (formatFilter !== 'ALL' && !item.formats.includes(formatFilter)) return false;
      if (!q) return true;
      return (
        item.partNumber.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
      );
    });
  }, [items, category, formatFilter, query]);

  const selectedItem = useMemo(
    () => filteredItems.find((i) => i.id === selectedId) ?? filteredItems[0] ?? items[0],
    [filteredItems, selectedId, items]
  );

  const selectedExternalLinks = useMemo(
    () => (selectedItem ? buildExternalResourceLinks(selectedItem) : null),
    [selectedItem]
  );

  const handleInspectLocalFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const names = files.map((f) => f.name.toLowerCase());
    const hasKicad = names.some((n) => n.endsWith('.kicad_mod') || n.endsWith('.kicad_sym') || n.endsWith('.pretty'));
    const hasAltium = names.some((n) => n.endsWith('.pcblib') || n.endsWith('.schlib') || n.endsWith('.intlib'));
    const hasEasy = names.some((n) => n.endsWith('.epro') || n.endsWith('.json'));
    const hasStep = names.some((n) => n.endsWith('.step') || n.endsWith('.stp') || n.endsWith('.wrl'));

    const detectedFormats: EdaFormat[] = [];
    if (hasKicad) detectedFormats.push('KiCad');
    if (hasAltium) detectedFormats.push('Altium');
    if (hasEasy) detectedFormats.push('EasyEDA');
    if (detectedFormats.length > 0) setNewFormats(detectedFormats);

    if (hasStep) setInc3d(true);
    if (names.some((n) => n.includes('mod') || n.includes('pcblib'))) setIncFootprint(true);
    if (names.some((n) => n.includes('sym') || n.includes('schlib'))) setIncSymbol(true);

    if (!newPart) {
      const base = files[0].name.replace(/\.[^/.]+$/, '');
      setNewPart(base);
    }

    setDetectedFilesInfo(
      `Đã kiểm tra ${files.length} file (${files.map((f) => f.name).slice(0, 3).join(', ')}). Hãy up lên Google Drive / OneDrive của bạn rồi dán link vào bên dưới.`
    );
  };

  const handleDownload = async (item: EdaComponentItem) => {
    if (strictGate && credits <= 0) {
      showToast('warn', 'Bạn đã hết lượt tải! Hãy đẩy 1 thư viện linh kiện lên kho để mở khóa +3 lượt tải.');
      setUploadOpen(true);
      return;
    }

    if (strictGate) {
      setCredits((c) => Math.max(0, c - 1));
    }

    setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, downloadsCount: it.downloadsCount + 1 } : it)));

    if (API_BASE) {
      fetch(`${API_BASE.replace(/\/$/, '')}/api/components/${encodeURIComponent(item.id)}/download`, {
        method: 'POST',
      }).catch(() => {});
    }

    window.open(item.downloadUrl, '_blank', 'noopener,noreferrer');
    showToast('ok', `Đã mở thư viện ${item.partNumber} (${item.storageProvider}).`);
  };

  const handleSubmitContribution = async () => {
    setFormError('');
    const trimmedPart = newPart.trim();
    const trimmedUrl = newUrl.trim();
    const trimmedSpecs = newSpecs.trim();

    if (trimmedPart.length < 2) {
      setFormError('Vui lòng nhập tên linh kiện / Part Number (VD: IRLZ44N hoặc R_0603).');
      return;
    }
    if (!isValidHttpUrl(trimmedUrl)) {
      setFormError('Link thư viện không hợp lệ. Vui lòng dán link https:// từ Google Drive, OneDrive, SnapMagic, GitHub hoặc GitLab.');
      return;
    }
    const provider = detectProvider(trimmedUrl);
    if (!provider) {
      setFormError('Vui lòng dùng link chia sẻ từ Google Drive, OneDrive, SnapMagic, GitHub hoặc GitLab.');
      return;
    }
    if (items.some((it) => it.downloadUrl.trim().toLowerCase() === trimmedUrl.toLowerCase())) {
      setFormError('Link thư viện này đã tồn tại trong kho. Vui lòng chia sẻ một thư viện khác chưa có.');
      return;
    }
    if (newFormats.length === 0) {
      setFormError('Hãy chọn ít nhất 1 định dạng phần mềm (KiCad / Altium / EasyEDA).');
      return;
    }

    const newItem: EdaComponentItem = {
      id: `contrib-${Date.now()}`,
      partNumber: trimmedPart,
      searchKeyword: trimmedPart,
      title: newTitle.trim() || `${trimmedPart} (${newPackage})`,
      category: newCategory,
      packageName: newPackage.trim() || 'SMD / THT',
      footprintVisual: newVisual,
      dimensionsMm: { length: 3.0, width: 2.0, height: 1.2, pitch: 2.0 },
      specs: trimmedSpecs || 'Đóng góp từ cộng đồng kỹ sư phần cứng',
      priceEstimate: newPrice.trim() || 'Xem giá tại LCSC / Shopee',
      formats: newFormats,
      includes: {
        symbol: incSymbol,
        footprint: incFootprint,
        model3dStep: inc3d,
        pcbLayoutSample: incPcb,
      },
      storageProvider: provider,
      downloadUrl: trimmedUrl,
      customBuyUrl: isValidHttpUrl(newBuyUrl) ? newBuyUrl.trim() : undefined,
      isStarterPlaceholderLink: false,
      contributor: newContributor.trim() || 'Cộng đồng Kỹ sư',
      downloadsCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setSubmitting(true);
    try {
      if (API_BASE) {
        await fetch(`${API_BASE.replace(/\/$/, '')}/api/components`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newItem),
        });
      }
    } catch {
      // Fallback gracefully
    } finally {
      setSubmitting(false);
    }

    setItems((prev) => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setCredits((c) => c + 3);
    setContribCount((n) => n + 1);
    setUploadOpen(false);
    setNewPart('');
    setNewTitle('');
    setNewSpecs('');
    setNewPrice('');
    setNewUrl('');
    setNewBuyUrl('');
    setDetectedFilesInfo('');
    showToast('ok', `Đã thêm ${newItem.partNumber} vào kho và mở khóa +3 lượt tải xuống!`);
  };

  const handleSaveOwnerEdit = (id: string) => {
    if (!isValidHttpUrl(editingUrlValue)) {
      showToast('warn', 'Link thư viện phải bắt đầu bằng https:// hoặc http://');
      return;
    }
    const provider = detectProvider(editingUrlValue) ?? 'Google Drive';
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              downloadUrl: editingUrlValue.trim(),
              storageProvider: provider,
              isStarterPlaceholderLink: false,
              customBuyUrl: isValidHttpUrl(editingBuyUrlValue) ? editingBuyUrlValue.trim() : it.customBuyUrl,
              priceEstimate: editingPriceValue.trim() || it.priceEstimate,
            }
          : it
      )
    );
    setEditingUrlId(null);
    showToast('ok', 'Đã cập nhật link thư viện, giá và link mua cho linh kiện.');
  };

  const handleExportCatalogJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edgeforge_components_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCatalogJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as EdaComponentItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
          showToast('ok', `Đã nạp ${parsed.length} linh kiện từ file JSON.`);
        }
      } catch {
        showToast('warn', 'File JSON không đúng định dạng kho linh kiện.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Share-to-Download Status Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(34,197,94,0.08))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <Package size={19} color="#38bdf8" />
                Kho Thư Viện Linh Kiện, Link SnapMagic &amp; Giá Mua
              </h2>
              <span className="badge badge-ok">Drive / OneDrive / SnapMagic = 0đ Storage</span>
            </div>
            <p className="card-desc" style={{ marginTop: 4 }}>
              Tổng hợp kho <strong>Trở, Tụ, Cuộn cảm, Diode, Transistor, MOSFET</strong> kèm Footprint, 3D STEP, link SnapMagic/UltraLibrarian và giá mua LCSC/Shopee.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="stat-box" style={{ padding: '0.42rem 0.75rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#93a4bd' }}>Lượt tải kho</div>
              <div className="mono" style={{ fontSize: '1.02rem', fontWeight: 700, color: credits > 0 ? '#22c55e' : '#f43f5e' }}>
                {strictGate ? `${credits} lượt` : 'Mở toàn bộ'}
              </div>
            </div>
            <div className="stat-box" style={{ padding: '0.42rem 0.75rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#93a4bd' }}>Đã đóng góp</div>
              <div className="mono" style={{ fontSize: '1.02rem', fontWeight: 700, color: '#38bdf8' }}>
                {contribCount} gói
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
              <CloudUpload size={16} /> Đẩy thư viện lên (+3 lượt)
            </button>
            <button
              className={`btn ${ownerMode ? 'btn-momo' : ''}`}
              title="Gắn link Google Drive, OneDrive hoặc link Affiliate Shopee/LCSC riêng"
              onClick={() => setOwnerMode((v) => !v)}
            >
              <Settings2 size={15} /> {ownerMode ? 'Đóng Quản trị' : 'Quản trị'}
            </button>
          </div>
        </div>

        {ownerMode && (
          <div
            style={{
              marginTop: '0.9rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid #243247',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '0.82rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={strictGate} onChange={(e) => setStrictGate(e.target.checked)} />
                Bật cơ chế đẩy 1 thư viện để tải xuống (Give-to-Get)
              </label>
              <button className="btn btn-sm" onClick={() => setCredits(0)}>
                Test 0 lượt tải
              </button>
              <button className="btn btn-sm" onClick={() => setCredits((c) => c + 3)}>
                +3 lượt test
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-sm" onClick={handleExportCatalogJson}>
                <Download size={13} /> Xuất catalog.json
              </button>
              <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                <FolderSync size={13} /> Nhập JSON
                <input type="file" accept=".json" hidden onChange={handleImportCatalogJson} />
              </label>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div
          className={`badge ${toast.type === 'ok' ? 'badge-ok' : 'badge-warn'}`}
          style={{ padding: '0.6rem 0.9rem', borderRadius: 10, fontSize: '0.83rem' }}
        >
          {toast.type === 'ok' ? <CheckCircle2 size={15} /> : <Lock size={15} />}
          {toast.text}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="card">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '0.85rem' }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: '#93a4bd' }} />
            <input
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="Tìm mã linh kiện, chân (0603, SOT-23, TO-220, SS34, AO3400...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as EdaFormat | 'ALL')}
          >
            <option value="ALL">Mọi phần mềm EDA</option>
            <option value="KiCad">KiCad (.kicad_sym / .pretty)</option>
            <option value="Altium">Altium (.SchLib / .PcbLib)</option>
            <option value="EasyEDA">EasyEDA</option>
          </select>
        </div>

        <div className="subtabs" style={{ marginBottom: 0 }}>
          <button className={`subtab ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>
            Tất cả ({categoryCounts.all})
          </button>
          {(Object.keys(CATEGORY_META) as ComponentCategory[]).map((cat) => (
            <button
              key={cat}
              className={`subtab ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {CATEGORY_META[cat].shortLabel} ({categoryCounts[cat] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Split: Component List + CAD/3D/Buy Inspector */}
      <div className="vault-split">
        <div className="card" style={{ padding: '0.75rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: 680, overflowY: 'auto' }}>
            {filteredItems.length === 0 && (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#93a4bd', fontSize: '0.86rem' }}>
                Không tìm thấy linh kiện phù hợp. Bạn có thể đóng góp linh kiện này lên kho!
              </div>
            )}

            {filteredItems.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    padding: '0.75rem 0.85rem',
                    borderRadius: 10,
                    border: `1px solid ${isSelected ? '#38bdf8' : '#243247'}`,
                    background: isSelected ? 'rgba(56, 189, 248, 0.08)' : '#0d131f',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div className="mono" style={{ fontWeight: 700, color: '#38bdf8', fontSize: '0.9rem' }}>
                        {item.partNumber}
                      </div>
                      <div style={{ fontSize: '0.83rem', fontWeight: 500, marginTop: 2 }}>{item.title}</div>
                    </div>
                    <span className="badge badge-info" style={{ flexShrink: 0 }}>
                      {item.packageName}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.77rem', color: '#93a4bd', marginTop: 5 }}>{item.specs}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, fontSize: '0.77rem', color: '#fbbf24' }}>
                    <Tag size={12} /> Giá tham khảo: <strong>{item.priceEstimate}</strong>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {item.formats.map((f) => (
                        <span key={f} className="badge" style={{ background: '#151e2e', color: '#cfe3ff', border: '1px solid #243247' }}>
                          {f}
                        </span>
                      ))}
                      <span className="badge" style={{ background: 'rgba(34,197,94,0.12)', color: '#86efac', border: '1px solid rgba(34,197,94,0.3)' }}>
                        {item.storageProvider}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                      {ownerMode && (
                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            setEditingUrlId(item.id);
                            setEditingUrlValue(item.downloadUrl);
                            setEditingBuyUrlValue(item.customBuyUrl ?? '');
                            setEditingPriceValue(item.priceEstimate);
                          }}
                        >
                          Sửa link &amp; giá
                        </button>
                      )}
                      <button
                        className={`btn btn-sm ${strictGate && credits <= 0 ? '' : 'btn-primary'}`}
                        onClick={() => handleDownload(item)}
                      >
                        {strictGate && credits <= 0 ? <Lock size={13} /> : <Download size={13} />}
                        {strictGate && credits <= 0 ? 'Đẩy để mở' : `Tải (${item.downloadsCount})`}
                      </button>
                    </div>
                  </div>

                  {ownerMode && editingUrlId === item.id && (
                    <div
                      style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        className="input mono"
                        placeholder="Link Google Drive / OneDrive / SnapMagic..."
                        value={editingUrlValue}
                        onChange={(e) => setEditingUrlValue(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="input"
                          placeholder="Giá tham khảo..."
                          value={editingPriceValue}
                          onChange={(e) => setEditingPriceValue(e.target.value)}
                        />
                        <input
                          className="input mono"
                          placeholder="Link mua (Shopee Affiliate / LCSC)..."
                          value={editingBuyUrlValue}
                          onChange={(e) => setEditingBuyUrlValue(e.target.value)}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-primary" onClick={() => handleSaveOwnerEdit(item.id)}>
                          Lưu thay đổi
                        </button>
                        <button className="btn btn-sm" onClick={() => setEditingUrlId(null)}>
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail: Footprint + 3D + SnapMagic/UltraLibrarian + Purchase Links */}
        {selectedItem && selectedExternalLinks && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <div>
                <div className="mono" style={{ fontSize: '0.98rem', fontWeight: 700, color: '#38bdf8' }}>
                  {selectedItem.partNumber}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#93a4bd', marginTop: 2 }}>
                  Đóng góp: <strong>{selectedItem.contributor}</strong> · {selectedItem.createdAt}
                </div>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => handleDownload(selectedItem)}>
                {strictGate && credits <= 0 ? <Lock size={13} /> : <ExternalLink size={13} />}
                Mở {selectedItem.storageProvider}
              </button>
            </div>

            <FootprintPreview item={selectedItem} />

            {/* External Famous EDA Library Portals */}
            <div className="stat-box">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#38bdf8', marginBottom: 6 }}>
                Tải thêm từ các kho thư viện EDA nổi tiếng thế giới:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <a className="btn btn-sm" href={selectedExternalLinks.snapmagic} target="_blank" rel="noreferrer">
                  SnapMagic (SnapEDA) <ExternalLink size={12} />
                </a>
                <a className="btn btn-sm" href={selectedExternalLinks.ultralibrarian} target="_blank" rel="noreferrer">
                  Ultra Librarian <ExternalLink size={12} />
                </a>
                <a className="btn btn-sm" href={selectedExternalLinks.grabcad} target="_blank" rel="noreferrer">
                  GrabCAD 3D <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* Pricing & Purchase / Affiliate Links */}
            <div className="stat-box" style={{ borderColor: 'rgba(245, 158, 11, 0.35)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: '#fbbf24' }}>
                  <ShoppingCart size={14} /> Giá tham khảo &amp; Link mua linh kiện
                </div>
                <span className="mono" style={{ fontSize: '0.78rem', color: '#fde68a' }}>
                  {selectedItem.priceEstimate}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <a className="btn btn-sm btn-primary" href={selectedExternalLinks.lcsc} target="_blank" rel="noreferrer">
                  Xem giá LCSC <ExternalLink size={12} />
                </a>
                <a className="btn btn-sm" href={selectedExternalLinks.digikey} target="_blank" rel="noreferrer">
                  DigiKey <ExternalLink size={12} />
                </a>
                <a className="btn btn-sm btn-momo" href={selectedExternalLinks.shopee} target="_blank" rel="noreferrer">
                  Mua nhanh Shopee VN <ExternalLink size={12} />
                </a>
              </div>
              <div style={{ fontSize: '0.73rem', color: '#93a4bd', marginTop: 6 }}>
                Mẹo kiếm thêm: Chủ web có thể gắn link <strong>Shopee Affiliate / Accesstrade</strong> vào nút mua hàng trong chế độ &quot;Quản trị&quot; để nhận hoa hồng.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Contribute / Upload Library Modal */}
      {uploadOpen && (
        <div className="modal-backdrop" onClick={() => setUploadOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '1.05rem' }}>
                <CloudUpload size={20} color="#38bdf8" />
                Đẩy Thư Viện Linh Kiện Lên Kho (+3 Lượt Tải)
              </div>
              <button className="btn btn-sm" onClick={() => setUploadOpen(false)}>
                <X size={15} />
              </button>
            </div>

            <div className="badge badge-info" style={{ marginBottom: '0.9rem', borderRadius: 8, padding: '0.5rem 0.75rem' }}>
              <ShieldCheck size={14} /> File nặng (.STEP, .PcbLib, .kicad_mod) giữ trên Google Drive / OneDrive để server miễn phí 0đ.
            </div>

            <div
              style={{
                border: '1px dashed #334866',
                borderRadius: 10,
                padding: '0.75rem',
                marginBottom: '0.9rem',
                background: '#0d131f',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.83rem' }}>
                <FileArchive size={17} color="#38bdf8" />
                <span>
                  <strong>Kiểm tra file thư viện trên máy</strong> (.zip, .kicad_mod, .kicad_sym, .step, .PcbLib) để tự nhận diện định dạng
                </span>
                <input type="file" multiple hidden onChange={handleInspectLocalFiles} />
              </label>
              {detectedFilesInfo && <div style={{ fontSize: '0.77rem', color: '#22c55e', marginTop: 6 }}>{detectedFilesInfo}</div>}
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Mã linh kiện / Part Number *</label>
                <input
                  className="input mono"
                  placeholder="VD: IRF540N hoặc R_0402"
                  value={newPart}
                  onChange={(e) => setNewPart(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Danh mục linh kiện *</label>
                <select className="select" value={newCategory} onChange={(e) => setNewCategory(e.target.value as ComponentCategory)}>
                  {(Object.keys(CATEGORY_META) as ComponentCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_META[c].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Mô tả ngắn</label>
                <input
                  className="input"
                  placeholder="VD: MOSFET kênh N 100V 33A kèm tản nhiệt"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Kiểu chân (Package / Footprint)</label>
                <input
                  className="input mono"
                  placeholder="VD: SOT-23, 0603, SMA, TO-220"
                  value={newPackage}
                  onChange={(e) => setNewPackage(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Hình minh họa Footprint</label>
                <select className="select" value={newVisual} onChange={(e) => setNewVisual(e.target.value as FootprintVisualType)}>
                  <option value="smd2pin">SMD 2 chân (Trở / Tụ gốm)</option>
                  <option value="smd_polarized">SMD có cực (Diode / Tụ hóa SMD)</option>
                  <option value="inductor_power">Cuộn cảm công suất SMD</option>
                  <option value="sot23">SOT-23 (BJT / MOSFET nhỏ)</option>
                  <option value="to252">TO-252 DPAK (MOSFET SMD)</option>
                  <option value="to220">TO-220 (Công suất chân cắm)</option>
                  <option value="axial">Axial / Radial chân cắm</option>
                </select>
              </div>
              <div className="field">
                <label>Giá tham khảo (VNĐ)</label>
                <input
                  className="input"
                  placeholder="VD: ~8.000đ / con"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: '0.75rem' }}>
              <label>Thông số kỹ thuật chính</label>
              <input
                className="input"
                placeholder="VD: 100V · 33A · Rds(on) 44mΩ · Đã test mạch thực tế"
                value={newSpecs}
                onChange={(e) => setNewSpecs(e.target.value)}
              />
            </div>

            <div className="grid-2" style={{ marginTop: '0.75rem' }}>
              <div className="field">
                <label>Link Google Drive / OneDrive / SnapMagic chứa thư viện *</label>
                <input
                  className="input mono"
                  placeholder="https://drive.google.com/... hoặc https://1drv.ms/..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Link mua sản phẩm (tùy chọn)</label>
                <input
                  className="input mono"
                  placeholder="https://shopee.vn/... hoặc https://www.lcsc.com/..."
                  value={newBuyUrl}
                  onChange={(e) => setNewBuyUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: '0.75rem' }}>
              <label>Tên người đóng góp</label>
              <input
                className="input"
                placeholder="VD: DatTran_HUST"
                value={newContributor}
                onChange={(e) => setNewContributor(e.target.value)}
              />
            </div>

            <div className="grid-2" style={{ marginTop: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.79rem', color: '#93a4bd', marginBottom: 6 }}>Phần mềm EDA hỗ trợ:</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.82rem' }}>
                  {(['KiCad', 'Altium', 'EasyEDA'] as EdaFormat[]).map((fmt) => (
                    <label key={fmt} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newFormats.includes(fmt)}
                        onChange={(e) =>
                          setNewFormats((prev) =>
                            e.target.checked ? [...prev, fmt] : prev.filter((item) => item !== fmt)
                          )
                        }
                      />
                      {fmt}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.79rem', color: '#93a4bd', marginBottom: 6 }}>Thành phần có trong gói:</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.82rem' }}>
                  <label style={{ display: 'inline-flex', gap: 4 }}>
                    <input type="checkbox" checked={incSymbol} onChange={(e) => setIncSymbol(e.target.checked)} /> Symbol
                  </label>
                  <label style={{ display: 'inline-flex', gap: 4 }}>
                    <input type="checkbox" checked={incFootprint} onChange={(e) => setIncFootprint(e.target.checked)} /> Footprint
                  </label>
                  <label style={{ display: 'inline-flex', gap: 4 }}>
                    <input type="checkbox" checked={inc3d} onChange={(e) => setInc3d(e.target.checked)} /> 3D STEP
                  </label>
                  <label style={{ display: 'inline-flex', gap: 4 }}>
                    <input type="checkbox" checked={incPcb} onChange={(e) => setIncPcb(e.target.checked)} /> PCB Layout
                  </label>
                </div>
              </div>
            </div>

            {formError && (
              <div className="badge badge-err" style={{ marginTop: '0.85rem', borderRadius: 8, padding: '0.5rem 0.75rem' }}>
                {formError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: '1rem' }}>
              <button className="btn" onClick={() => setUploadOpen(false)}>
                Hủy
              </button>
              <button className="btn btn-primary" disabled={submitting} onClick={handleSubmitContribution}>
                <Unlock size={15} /> {submitting ? 'Đang lưu...' : 'Đẩy lên Kho & Mở khóa +3 lượt tải'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
