import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  Bold, Code2,
  Eye, FileText,
  Heading2, List,
  ListOrdered, Save,
  Loader2, Pilcrow,
} from 'lucide-react';
import Card from '../../../UI/Card';
import Loader from '../../../UI/Loader';
import StatusBadge from '../../../UI/StatusBadge';
import { getLegalPages, saveLegalPage } from '../../../Redux/Services/legalServices';
import { useTranslation } from '../../../../i18n/languageContextValue';

const LEGAL_TABS = [
  {
    slug: 'terms_and_conditions',
    label: 'Terms and Conditions',
    defaultTitle: 'Terms and Conditions',
  },
  {
    slug: 'privacy_policy',
    label: 'Privacy Policy',
    defaultTitle: 'Privacy Policy',
  },
  {
    slug: 'service_terms',
    label: 'Service-Specific Terms',
    defaultTitle: 'Service-Specific Terms',
  },
];

const createEmptyDoc = (tab) => ({
  slug: tab.slug,
  title: tab.defaultTitle,
  version: '1.0',
  is_active: true,
  content_html: '',
  html_file_path: '',
  html_file_url: '',
  updated_at: null,
});

const createInitialDocs = () =>
  LEGAL_TABS.reduce((acc, tab) => {
    acc[tab.slug] = createEmptyDoc(tab);
    return acc;
  }, {});

const buildPreviewDocument = (title, html) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      body {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #1e293b;
        margin: 0;
        padding: 20px;
        line-height: 1.6;
        font-size: 14px;
      }
      h1 { font-size: 20px; color: #00397F; margin: 0 0 12px; }
      h2 { font-size: 16px; color: #0f172a; margin: 18px 0 8px; }
      h3 { font-size: 14px; color: #334155; margin: 14px 0 6px; }
      p { margin: 0 0 10px; }
      ul, ol { margin: 0 0 12px; padding-left: 22px; }
      li { margin-bottom: 4px; }
      strong { color: #0f172a; }
    </style>
  </head>
  <body>
    ${title ? `<h1>${String(title).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))}</h1>` : ''}
    ${html || '<p style="color:#94a3b8;">No HTML content added yet.</p>'}
  </body>
</html>`;

const mapDocsFromApi = (items) => {
  const next = createInitialDocs();
  if (Array.isArray(items)) {
    items.forEach((item) => {
      if (!item?.slug || !next[item.slug]) return;
      next[item.slug] = {
        ...next[item.slug],
        ...item,
        title: item.title ?? next[item.slug].title,
        version: item.version ?? '1.0',
        is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
        content_html: item.content_html ?? '',
      };
    });
  }
  return next;
};

const LegalPoliciesSection = () => {
  const { t } = useTranslation();
  const [activeSlug, setActiveSlug] = useState(LEGAL_TABS[0].slug);
  const [docs, setDocs] = useState(createInitialDocs);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [viewMode, setViewMode] = useState('editor');
  const textareaRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadLegal = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await getLegalPages(controller.signal);
        if (controller.signal.aborted) return;
        setDocs(mapDocsFromApi(res?.data));
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return;
        }
        const msg = err.response?.data?.message || err.message || t('settings.legal.errLoad');
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadLegal();
    return () => controller.abort();
  }, [t]);

  const activeTab = LEGAL_TABS.find((tab) => tab.slug === activeSlug) || LEGAL_TABS[0];
  const activeTabLabel = t(`settings.legal.tabs.${activeTab.slug}`, activeTab.label);
  const currentDoc = docs[activeSlug] || createEmptyDoc(activeTab);

  const updateCurrentDoc = (patch) => {
    setDocs((prev) => ({
      ...prev,
      [activeSlug]: {
        ...prev[activeSlug],
        ...patch,
      },
    }));
  };

  const handleTabChange = (slug) => {
    setActiveSlug(slug);
    setFieldErrors({});
    setViewMode('editor');
  };

  const insertSnippet = (before, after = '', placeholder = '') => {
    const el = textareaRef.current;
    const current = currentDoc.content_html || '';
    if (!el) {
      updateCurrentDoc({ content_html: `${current}${before}${placeholder}${after}` });
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const nextValue = `${current.slice(0, start)}${before}${selected}${after}${current.slice(end)}`;
    updateCurrentDoc({ content_html: nextValue });
    if (fieldErrors.content_html) {
      setFieldErrors((prev) => ({
        ...prev,
        content_html: ''
      }));
    }

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleSave = async () => {
    const nextErrors = {};
    if (!currentDoc.title.trim()) {
      nextErrors.title = t('settings.legal.errTitle');
    }
    if (!currentDoc.version.trim()) {
      nextErrors.version = t('settings.legal.errVersion');
    }
    if (!currentDoc.content_html.trim()) {
      nextErrors.content_html = t('settings.legal.errContent');
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setViewMode('editor');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await saveLegalPage(activeSlug, {
        title: currentDoc.title.trim(),
        version: currentDoc.version.trim(),
        is_active: Boolean(currentDoc.is_active),
        content_html: currentDoc.content_html,
      });

      if (res?.data) {
        updateCurrentDoc({
          ...res.data,
          title: res.data.title ?? currentDoc.title.trim(),
          version: res.data.version ?? currentDoc.version.trim(),
          is_active: res.data.is_active !== undefined ? Boolean(res.data.is_active) : currentDoc.is_active,
          content_html: res.data.content_html ?? currentDoc.content_html,
        });
      }
      toast.success(
        res?.message || t('settings.legal.msgSaved').replace('{label}', activeTabLabel)
      );
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        t('settings.legal.errSave').replace('{label}', activeTabLabel);
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      icon={FileText}
      title={t('settings.legal.title')}
      subtitle={t('settings.legal.subtitle')}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading || saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] disabled:opacity-60 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{t('settings.legal.saveBtn').replace('{label}', activeTabLabel)}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 gap-1">
            {LEGAL_TABS.map((tab) => {
              const doc = docs[tab.slug];
              const isSelected = tab.slug === activeSlug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => handleTabChange(tab.slug)}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${isSelected
                    ? 'bg-[#00397F] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'}`}
                >
                  <span>{t(`settings.legal.tabs.${tab.slug}`, tab.label)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={currentDoc.is_active ? 'Active' : 'Inactive'} />
          </div>
        </div>

        {loading ? (
          <Loader size="md" text={t('settings.legal.loading')} />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start">
              <div className="sm:col-span-6">
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.legal.pageTitleLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={currentDoc.title}
                  onChange={(e) => {
                    updateCurrentDoc({ title: e.target.value });
                    if (fieldErrors.title)
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: ''
                      }));
                  }}
                  placeholder={activeTab.defaultTitle}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${fieldErrors.title
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#00397F]'}`}
                />
                {fieldErrors.title && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.title}</p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label className="block font-medium text-slate-700 mb-1">
                  {t('settings.legal.statusLabel')}
                </label>
                <label className="h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 cursor-pointer">
                  <span className="font-semibold text-slate-700">
                    {currentDoc.is_active ? t('settings.legal.active') : t('settings.legal.inactive')}
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(currentDoc.is_active)}
                    onChange={(e) => updateCurrentDoc({ is_active: e.target.checked })}
                    className="rounded border-slate-300 text-[#00397F] focus:ring-[#00397F]"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-medium text-slate-700">
                  {t('settings.legal.contentHtmlLabel')} <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  {viewMode === 'editor' && (
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 gap-0.5">
                      <button
                        type="button"
                        title={t('settings.legal.toolbarHeading')}
                        onClick={() => insertSnippet('<h2>', '</h2>', 'Section Heading')}
                        className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#00397F] cursor-pointer"
                      >
                        <Heading2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t('settings.legal.toolbarParagraph')}
                        onClick={() => insertSnippet('<p>', '</p>', 'Paragraph text')}
                        className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#00397F] cursor-pointer"
                      >
                        <Pilcrow className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t('settings.legal.toolbarBold')}
                        onClick={() => insertSnippet('<strong>', '</strong>', 'bold text')}
                        className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#00397F] cursor-pointer"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t('settings.legal.toolbarBulletList')}
                        onClick={() => insertSnippet('<ul>\n  <li>', '</li>\n</ul>', 'List item')}
                        className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#00397F] cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t('settings.legal.toolbarNumberedList')}
                        onClick={() => insertSnippet('<ol>\n  <li>', '</li>\n</ol>', 'List item')}
                        className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#00397F] cursor-pointer"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 gap-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('editor')}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${viewMode === 'editor'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      <Code2 className="w-3 h-3" />
                      <span>{t('settings.legal.htmlBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('preview')}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${viewMode === 'preview'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{t('settings.legal.previewBtn')}</span>
                    </button>
                  </div>
                </div>
              </div>

              {viewMode === 'editor' ? (
                <textarea
                  ref={textareaRef}
                  rows={14}
                  value={currentDoc.content_html}
                  onChange={(e) => {
                    updateCurrentDoc({ content_html: e.target.value });
                    if (fieldErrors.content_html) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        content_html: ''
                      }));
                    }
                  }}
                  placeholder={t('settings.legal.htmlPlaceholder')}
                  className={`w-full rounded-xl border px-3.5 py-3 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 focus:outline-none ${fieldErrors.content_html
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#00397F]'}`}
                />
              ) : (
                <iframe
                  title={`${activeTabLabel} ${t('settings.legal.previewTitleSuffix')}`}
                  sandbox=""
                  srcDoc={buildPreviewDocument(currentDoc.title, currentDoc.content_html)}
                  className="w-full h-[340px] rounded-xl border border-slate-200 bg-white"
                />
              )}
              {fieldErrors.content_html && (
                <p className="text-xs text-red-600">{fieldErrors.content_html}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default LegalPoliciesSection;