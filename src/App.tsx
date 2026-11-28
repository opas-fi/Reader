import HomeAppearance from './components/HomeAppearance';
import './home.css';
import {version} from '../package.json';
import {useEffectiveDark} from './hooks/useEffectiveDark';
import {setPreference,readEnumPreference} from './utils/preferences';
import {useColorPalette} from './hooks/useColorPalette';
import ReaderErrorBoundary from './components/ReaderErrorBoundary';
import './color-palettes.css';
import { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, Navigate, useLocation, matchPath } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HomePage from './pages/HomePage';
import ChapterPage from './pages/ChapterPage';
import PageReader from './pages/PageReader';
import NotFoundPage from './pages/NotFoundPage';
import { SUPPORTED_LANGUAGES, setLanguage } from './i18n';
import { applyBgPreset, loadBgPreset } from './utils/bgColor';
import './App.css';

function applyTheme(theme: 'light' | 'dark' | 'system') {
  const html = document.documentElement;
  if (theme === 'light') html.setAttribute('data-theme', 'light');
  else if (theme === 'dark') html.setAttribute('data-theme', 'dark');
  else html.removeAttribute('data-theme');
  setPreference('theme', theme);
}

/** Inner app that can read location */
function AppContent() {
  useColorPalette();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isPageReader = !!matchPath('/page/:number',location.pathname);
  const isChapterPage = location.pathname==='/' || !!matchPath('/chapter/:id',location.pathname);

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    return readEnumPreference('theme',['light','dark','system'] as const,'system');
  });
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  const isDark = useEffectiveDark(theme);

  const [bgPreset, setBgPreset] = useState<string>(() => loadBgPreset(isDark));

  useEffect(()=>{applyBgPreset(bgPreset,isDark);},[bgPreset,isDark]);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    setTheme(next);
  };

  const handleBgPresetChange = (id: string) => {
    setBgPreset(id);
    setPreference('bgPreset', id);
  };

  return (
    <div className={`app${isChapterPage||isPageReader?' reader-app':' home-app'}`}>
      <a href="#main-content" className="skip-nav" onClick={event=>{
        event.preventDefault();
        const main=document.getElementById('main-content');
        if(main){main.focus();main.scrollIntoView({block:'start'});}
      }}>
        {t('a11y.skip_to_content')}
      </a>

      {/* App nav — only shown on home page; chapter page has its own header */}
      {!isChapterPage && !isPageReader && (
        <nav className="app-nav" aria-label={t('a11y.main_nav')}>
          <Link to="/home" className="app-logo">
            {t('app.title')}
          </Link>
          <div className="app-nav-right">
            <HomeAppearance theme={theme} onThemeChange={setTheme}/>
            {/* Globe icon + language selector — always visible even to non-Finnish speakers */}
            <div className="lang-selector-wrap">
              <svg
                className="lang-globe-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <select
                className="nav-lang-select"
                value={i18n.language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label={t('lang.select')}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </nav>
      )}

      <Routes>
        <Route path="/" element={<Navigate to="/chapter/1" replace/>} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/page/:number" element={<PageReader />} />
        <Route
          path="/chapter/:id"
          element={
            <ChapterPage
              theme={theme}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              bgPreset={bgPreset}
              onBgPresetChange={handleBgPresetChange}
            />
          }
        />
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>

      {!isChapterPage && !isPageReader && (
        <footer className="app-footer" role="contentinfo">
          <p>{t('footer.source',{version})}</p>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ReaderErrorBoundary><HashRouter>
      <AppContent />
    </HashRouter></ReaderErrorBoundary>
  );
}
