import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CheckSquare,
  Clapperboard,
  Copy,
  Download,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  buildContentProductionPrompt,
  type ContentAgentMode,
  type ContentBatchMode,
  type ContentTone,
  type ContentVisualMode,
} from '../services/contentPromptGenerator';
import '../styles/content-prompt-studio.css';

interface GitHubDirItem {
  name: string;
  type: 'file' | 'dir';
  path: string;
}

interface RepoConfig {
  upstreamOwner: string;
  upstreamRepo: string;
  forkOwner: string;
  branch: string;
  token: string;
}

const STORAGE_KEY = 'publab_content_prompt_cfg_v1';

function loadInitialRepoConfig(): RepoConfig {
  const defaults: RepoConfig = {
    upstreamOwner: 'aref-asadi',
    upstreamRepo: 'PubLab',
    forkOwner: 'contrarianist',
    branch: 'main',
    token: '',
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...defaults, ...JSON.parse(saved) };
    }
    // Try to reuse token/owner if user already configured PubLab GitHub Workspace
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.toLowerCase().includes('github')) continue;
      const raw = localStorage.getItem(k);
      if (!raw || !raw.startsWith('{')) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (typeof parsed.token === 'string' && parsed.token) {
        defaults.token = parsed.token;
      }
      if (typeof parsed.owner === 'string' && parsed.owner) {
        defaults.upstreamOwner = parsed.owner;
      }
      if (typeof parsed.repo === 'string' && parsed.repo) {
        defaults.upstreamRepo = parsed.repo;
      }
    }
  } catch {
    // ignore storage errors
  }

  return defaults;
}

async function fetchGitHubDir(
  owner: string,
  repo: string,
  dirPath: string,
  branch: string,
  token: string
): Promise<GitHubDirItem[]> {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${dirPath}?ref=${encodeURIComponent(branch)}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`خطای گیت‌هاب (${res.status}): امکان خواندن ${dirPath} وجود نداشت.`);
  }
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data as GitHubDirItem[];
}

export const ContentPromptStudio: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [topbarTarget, setTopbarTarget] = useState<Element | null>(null);
  const [showRepoSettings, setShowRepoSettings] = useState(false);

  const [repoCfg, setRepoCfg] = useState<RepoConfig>(() => loadInitialRepoConfig());
  const [books, setBooks] = useState<string[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>('');
  const [chapters, setChapters] = useState<string[]>([]);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [chapterQuery, setChapterQuery] = useState('');

  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [agentMode, setAgentMode] = useState<ContentAgentMode>('gemini-mcp');
  const [visualMode, setVisualMode] = useState<ContentVisualMode>('native-images');
  const [tone, setTone] = useState<ContentTone>('contrarian');
  const [batchMode, setBatchMode] = useState<ContentBatchMode>('per-chapter');
  const [targetDurationSec, setTargetDurationSec] = useState<number>(55);
  const [includeCaptions, setIncludeCaptions] = useState<boolean>(true);
  const [extraNotes, setExtraNotes] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Portal button smoothly into PubLab's existing .topbar-brand if available
  useEffect(() => {
    const findTarget = () => document.querySelector('.topbar-brand');
    const existing = findTarget();
    if (existing) {
      setTopbarTarget(existing);
      return;
    }
    const observer = new MutationObserver(() => {
      const found = findTarget();
      if (found) {
        setTopbarTarget(found);
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(repoCfg));
    } catch {
      // ignore
    }
  }, [repoCfg]);

  const loadBooks = useCallback(async () => {
    setLoadingBooks(true);
    setErrorMsg('');
    try {
      const entries = await fetchGitHubDir(
        repoCfg.upstreamOwner,
        repoCfg.upstreamRepo,
        'workspace',
        repoCfg.branch,
        repoCfg.token
      );
      const dirs = entries
        .filter((e) => e.type === 'dir')
        .map((e) => e.name)
        .sort((a, b) => a.localeCompare(b));
      setBooks(dirs);
      setSelectedBook((prev) => (prev && dirs.includes(prev) ? prev : dirs[0] || ''));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'خطا در دریافت لیست کتاب‌ها از گیت‌هاب');
    } finally {
      setLoadingBooks(false);
    }
  }, [repoCfg]);

  const loadChapters = useCallback(
    async (bookSlug: string) => {
      if (!bookSlug) {
        setChapters([]);
        setSelectedChapters([]);
        return;
      }
      setLoadingChapters(true);
      setErrorMsg('');
      try {
        const entries = await fetchGitHubDir(
          repoCfg.upstreamOwner,
          repoCfg.upstreamRepo,
          `workspace/${bookSlug}/chapters`,
          repoCfg.branch,
          repoCfg.token
        );
        const mdFiles = entries
          .filter((e) => e.type === 'file' && /\.md$/i.test(e.name))
          .map((e) => e.name)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        setChapters(mdFiles);
        setSelectedChapters(mdFiles.length > 0 ? [mdFiles[0]] : []);
      } catch (err) {
        setChapters([]);
        setSelectedChapters([]);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : `پوشه chapters/ برای پروژه ${bookSlug} یافت نشد.`
        );
      } finally {
        setLoadingChapters(false);
      }
    },
    [repoCfg]
  );

  useEffect(() => {
    if (open && books.length === 0) {
      loadBooks();
    }
  }, [open, books.length, loadBooks]);

  useEffect(() => {
    if (open && selectedBook) {
      loadChapters(selectedBook);
    }
  }, [open, selectedBook, loadChapters]);

  const filteredChapters = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter((c) => c.toLowerCase().includes(q));
  }, [chapters, chapterQuery]);

  const toggleChapter = (name: string) => {
    setSelectedChapters((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const generatedPrompt = useMemo(() => {
    if (!selectedBook || selectedChapters.length === 0) return '';
    return buildContentProductionPrompt({
      upstreamRepo: `${repoCfg.upstreamOwner}/${repoCfg.upstreamRepo}`,
      forkRepo: `${repoCfg.forkOwner}/${repoCfg.upstreamRepo}`,
      bookSlug: selectedBook,
      bookTitle: selectedBook.replace(/-/g, ' '),
      selectedChapters,
      agentMode,
      visualMode,
      tone,
      batchMode,
      targetDurationSec,
      includeCaptions,
      extraNotes,
    });
  }, [
    selectedBook,
    selectedChapters,
    repoCfg,
    agentMode,
    visualMode,
    tone,
    batchMode,
    targetDurationSec,
    includeCaptions,
    extraNotes,
  ]);

  const handleCopy = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('دسترسی کلیپ‌بورد مسدود است؛ متن پرامپت را دستی کپی کنید.');
    }
  };

  const handleDownloadTxt = () => {
    if (!generatedPrompt) return;
    const blob = new Blob([generatedPrompt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${selectedBook}-${selectedChapters.length}ch.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const triggerButton = topbarTarget ? (
    createPortal(
      <button
        type="button"
        className="btn btn-sm cps-topbar-trigger"
        onClick={() => setOpen(true)}
        title="انتخاب کتاب و فصل‌ها و ساخت پرامپت آماده تولید ریلز برای ایجنت"
      >
        <Clapperboard size={15} />
        <span>پرامپت محتوا</span>
      </button>,
      topbarTarget
    )
  ) : (
    <button
      type="button"
      className="cps-floating-trigger"
      onClick={() => setOpen(true)}
      title="ساخت پرامپت تولید محتوا و ریلز"
    >
      <Clapperboard size={16} />
      <span>پرامپت محتوا</span>
    </button>
  );

  return (
    <>
      {triggerButton}

      {open && (
        <div className="cps-backdrop" onClick={() => setOpen(false)}>
          <div className="cps-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cps-header">
              <div className="cps-header-title">
                <Sparkles size={20} color="#6d28d9" />
                <div>
                  <h2>استودیوی پرامپت تولید محتوا (ریلز PubLab)</h2>
                  <p>
                    کتاب و فصل‌های دلخواه را انتخاب کنید تا پرامپت دقیق و آماده برای Gemini MCP،
                    Gemini Task یا Codex تولید شود.
                  </p>
                </div>
              </div>
              <div className="cps-btn-group">
                <button
                  type="button"
                  className="cps-btn"
                  onClick={() => setShowRepoSettings((s) => !s)}
                >
                  <Settings2 size={14} />
                  <span>تنظیمات مخزن</span>
                </button>
                <button type="button" className="cps-btn" onClick={() => setOpen(false)}>
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="cps-body">
              {/* Right Column (in RTL): Book, Chapters & Options */}
              <div className="cps-col cps-col-left">
                {showRepoSettings && (
                  <div className="cps-section">
                    <div className="cps-section-head">
                      <span>تنظیمات مخزن گیت‌هاب</span>
                      <button
                        type="button"
                        className="cps-btn"
                        onClick={loadBooks}
                        disabled={loadingBooks}
                      >
                        <RefreshCw size={13} />
                        <span>بارگذاری مجدد</span>
                      </button>
                    </div>
                    <div className="cps-grid-2">
                      <div className="cps-field">
                        <label>مالک مخزن اصلی (Upstream)</label>
                        <input
                          value={repoCfg.upstreamOwner}
                          onChange={(e) =>
                            setRepoCfg((c) => ({ ...c, upstreamOwner: e.target.value }))
                          }
                        />
                      </div>
                      <div className="cps-field">
                        <label>نام مخزن</label>
                        <input
                          value={repoCfg.upstreamRepo}
                          onChange={(e) =>
                            setRepoCfg((c) => ({ ...c, upstreamRepo: e.target.value }))
                          }
                        />
                      </div>
                      <div className="cps-field">
                        <label>مالک فورک (برای کار ایجنت)</label>
                        <input
                          value={repoCfg.forkOwner}
                          onChange={(e) =>
                            setRepoCfg((c) => ({ ...c, forkOwner: e.target.value }))
                          }
                        />
                      </div>
                      <div className="cps-field">
                        <label>برنچ</label>
                        <input
                          value={repoCfg.branch}
                          onChange={(e) => setRepoCfg((c) => ({ ...c, branch: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="cps-field">
                      <label>توکن گیت‌هاب (اختیاری — برای ریپوی عمومی لازم نیست)</label>
                      <input
                        type="password"
                        placeholder="ghp_..."
                        value={repoCfg.token}
                        onChange={(e) => setRepoCfg((c) => ({ ...c, token: e.target.value }))}
                      />
                    </div>
                  </div>
                )}

                {errorMsg && <div className="cps-alert">{errorMsg}</div>}

                {/* Book selector */}
                <div className="cps-section">
                  <div className="cps-section-head">
                    <span>۱. انتخاب پروژه / کتاب ({books.length})</span>
                    <button
                      type="button"
                      className="cps-btn"
                      onClick={loadBooks}
                      disabled={loadingBooks}
                    >
                      <RefreshCw size={13} />
                      <span>{loadingBooks ? 'در حال دریافت...' : 'بروزرسانی'}</span>
                    </button>
                  </div>
                  <div className="cps-field">
                    <select
                      value={selectedBook}
                      onChange={(e) => setSelectedBook(e.target.value)}
                      disabled={loadingBooks || books.length === 0}
                    >
                      {books.length === 0 && <option value="">پروژه‌ای یافت نشد</option>}
                      {books.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Chapters multi-select */}
                <div className="cps-section">
                  <div className="cps-section-head">
                    <span>
                      ۲. انتخاب فصل‌ها ({selectedChapters.length} از {chapters.length} انتخاب‌شده)
                    </span>
                    <div className="cps-btn-group">
                      <button
                        type="button"
                        className="cps-btn"
                        onClick={() => setSelectedChapters(filteredChapters)}
                        disabled={filteredChapters.length === 0}
                      >
                        انتخاب همه
                      </button>
                      <button
                        type="button"
                        className="cps-btn"
                        onClick={() => setSelectedChapters([])}
                        disabled={selectedChapters.length === 0}
                      >
                        پاک کردن
                      </button>
                    </div>
                  </div>

                  <div className="cps-field">
                    <div style={{ position: 'relative' }}>
                      <input
                        placeholder="جست‌وجو در نام فصل‌ها..."
                        value={chapterQuery}
                        onChange={(e) => setChapterQuery(e.target.value)}
                      />
                      <Search
                        size={14}
                        style={{
                          position: 'absolute',
                          left: 10,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                          pointerEvents: 'none',
                        }}
                      />
                    </div>
                  </div>

                  <div className="cps-chapters-list">
                    {loadingChapters ? (
                      <div style={{ padding: 12 }} className="cps-muted">
                        در حال خواندن فصل‌های کتاب از گیت‌هاب...
                      </div>
                    ) : filteredChapters.length === 0 ? (
                      <div style={{ padding: 12 }} className="cps-muted">
                        فصلی در پوشه chapters/ یافت نشد.
                      </div>
                    ) : (
                      filteredChapters.map((ch) => {
                        const isSelected = selectedChapters.includes(ch);
                        return (
                          <div
                            key={ch}
                            className={`cps-chapter-row ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleChapter(ch)}
                          >
                            {isSelected ? (
                              <CheckSquare size={15} color="#4f46e5" />
                            ) : (
                              <Square size={15} color="#94a3b8" />
                            )}
                            <span className="cps-chapter-name">{ch}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Production options */}
                <div className="cps-section">
                  <div className="cps-section-head">
                    <span>۳. تنظیمات ایجنت و سبک ریلز</span>
                  </div>
                  <div className="cps-grid-2">
                    <div className="cps-field">
                      <label>محیط ایجنت مقصد</label>
                      <select
                        value={agentMode}
                        onChange={(e) => setAgentMode(e.target.value as ContentAgentMode)}
                      >
                        <option value="gemini-mcp">Gemini Chat + GitHub MCP (رندر لوکال)</option>
                        <option value="gemini-task">Gemini Task (کنترل سهمیه ماهانه)</option>
                        <option value="codex">ChatGPT Codex + GitHub</option>
                      </select>
                    </div>
                    <div className="cps-field">
                      <label>منبع تصویر / ویدیو (مدل داخلی)</label>
                      <select
                        value={visualMode}
                        onChange={(e) => setVisualMode(e.target.value as ContentVisualMode)}
                      >
                        <option value="native-images">تصویر مدل داخلی (Nano Banana / GPT)</option>
                        <option value="native-video">کلیپ ویدیویی کوتاه (Veo / Sora)</option>
                        <option value="editorial-svg">تصویرسازی ادیتوریال SVG خودکار</option>
                      </select>
                    </div>
                    <div className="cps-field">
                      <label>لحن و قلاب ریلز</label>
                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value as ContentTone)}
                      >
                        <option value="contrarian">چالشی و خلاف جریان</option>
                        <option value="analytical">تحلیلی و آموزشی</option>
                        <option value="storytelling">داستان‌گو و سینمایی</option>
                      </select>
                    </div>
                    <div className="cps-field">
                      <label>مدت‌زمان هدف هر ریلز (ثانیه)</label>
                      <input
                        type="number"
                        min={25}
                        max={90}
                        value={targetDurationSec}
                        onChange={(e) => setTargetDurationSec(Number(e.target.value) || 55)}
                      />
                    </div>
                  </div>

                  {selectedChapters.length > 1 && (
                    <div className="cps-field">
                      <label>نحوه خروجی برای فصل‌های چندتایی</label>
                      <select
                        value={batchMode}
                        onChange={(e) => setBatchMode(e.target.value as ContentBatchMode)}
                      >
                        <option value="per-chapter">برای هر فصل یک ریلز مجزا بساز</option>
                        <option value="combined">همه فصل‌های انتخابی را در یک ریلز ترکیب کن</option>
                      </select>
                    </div>
                  )}

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={includeCaptions}
                      onChange={(e) => setIncludeCaptions(e.target.checked)}
                    />
                    <span>فعال‌سازی زیرنویس متحرک وایرال با هایلایت کلمه‌به‌کلمه</span>
                  </label>

                  <div className="cps-field">
                    <label>یادداشت اضافی برای ایجنت (اختیاری)</label>
                    <textarea
                      rows={2}
                      placeholder="مثلاً: روی مثال شرکت PayPal تمرکز کن، یا در Gemini Task خروجی MP4 هم رندر بگیر..."
                      value={extraNotes}
                      onChange={(e) => setExtraNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Left Column (in RTL): Live Prompt Output */}
              <div className="cps-col">
                <div className="cps-actions">
                  <strong style={{ fontSize: 13.5 }}>پرامپت آماده برای ایجنت</strong>
                  <div className="cps-btn-group">
                    <button
                      type="button"
                      className="cps-btn"
                      onClick={handleDownloadTxt}
                      disabled={!generatedPrompt}
                    >
                      <Download size={14} />
                      <span>دانلود .txt</span>
                    </button>
                    <button
                      type="button"
                      className="cps-btn cps-btn-primary"
                      onClick={handleCopy}
                      disabled={!generatedPrompt}
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? 'کپی شد!' : 'کپی پرامپت'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  className="cps-prompt-box"
                  readOnly
                  value={
                    generatedPrompt ||
                    'حداقل یک کتاب و یک فصل را از ستون کناری انتخاب کنید تا پرامپت آماده نمایش داده شود.'
                  }
                />

                <div className="cps-muted">
                  پس از اینکه ایجنت PR زد و مرج کردید، در ترمینال VS Code داخل پوشه{' '}
                  <code>reels-engine/</code> فقط یک دستور بزنید:{' '}
                  <code dir="ltr">
                    npm run render -- ../workspace/{selectedBook || '<book>'}/content/&lt;reel&gt;.json
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
