import {lazy, Suspense, useEffect, useState} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav, TopNavHeading, TopNavItem} from '@astryxdesign/core/TopNav';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {Icon} from '@astryxdesign/core/Icon';
import {Button} from '@astryxdesign/core/Button';
import {Kbd} from '@astryxdesign/core/Kbd';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {
  AcademicCapIcon, MagnifyingGlassIcon, HomeIcon, BookOpenIcon, TrophyIcon, BuildingLibraryIcon, BookmarkSquareIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid, BookOpenIcon as BookSolid, TrophyIcon as TrophySolid, BuildingLibraryIcon as BuildingLibrarySolid,
  BookmarkSquareIcon as NotebookSolid,
} from '@heroicons/react/24/solid';
import {useRoute, type Page} from './lib/route';
import {DetailProvider} from './components/Detail';
import {SearchPalette} from './components/SearchPalette';
import {SiteFooter} from './components/SiteFooter';
import {ScrollPencil, PencilLoader} from './components/Playful';
import {Home} from './pages/Home';
const Teachers = lazy(() => import('./pages/Teachers').then((m) => ({default: m.Teachers})));
const Activities = lazy(() => import('./pages/Activities').then((m) => ({default: m.Activities})));
const QuizPage = lazy(() => import('./pages/Quiz').then((m) => ({default: m.QuizPage})));
const Voices = lazy(() => import('./pages/Voices').then((m) => ({default: m.Voices})));
const About = lazy(() => import('./pages/About').then((m) => ({default: m.About})));
const Saved = lazy(() => import('./pages/Saved').then((m) => ({default: m.Saved})));
const SchoolGuide = lazy(() => import('./pages/SchoolGuide').then((m) => ({default: m.SchoolGuide})));
const PlannerIntro = lazy(() => import('./pages/PlannerIntro').then((m) => ({default: m.PlannerIntro})));

const NAV: [Page, string, string][] = [
  ['teachers', '先生図鑑', '#teachers'],
  ['clubs', '部活動', '#clubs'],
  ['committees', '委員会', '#committees'],
  ['day', 'まなびやナビ', '#day'],
  ['voices', '本音', '#voices'],
];

const TITLES: Partial<Record<Page, string>> = {
  planner: 'マイ手帳', teachers: '先生図鑑・ランキング', voices: '学校生活の本音', saved: '気になるリスト',
  about: 'このサイトについて',
};

export function App() {
  const route = useRoute();
  const [searchOpen, setSearchOpen] = useState(false);

  // 「/」キーで検索を開く（入力欄にいるときは除く）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"]')) return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // ページが変わったら先頭へ戻り、タブのタイトルを変える
  // まなびやナビの中（タブ・曜日・教室）を切り替えたときは、先頭に戻さない
  const key = route.page === 'day' ? 'day' : `${route.page}/${route.mode ?? ''}/${route.arg ?? ''}`;
  useEffect(() => { window.scrollTo({top: 0, behavior: 'auto'}); }, [key]);
  const titleKey = `${route.page}/${route.page === 'day' ? (route.mode === 'map' ? 'map' : '') : route.mode ?? ''}`;
  useEffect(() => {
    const {page, mode} = route;
    const title = page === 'clubs' ? (mode === 'quiz' ? '部活診断' : '部活動ガイド')
      : page === 'committees' ? (mode === 'quiz' ? '委員会診断' : '委員会ガイド')
      : page === 'day' ? (mode === 'map' ? '校内マップ | まなびやナビ' : '時間割 | まなびやナビ')
      : TITLES[page];
    document.title = title ? `${title} | スクールライフ完全攻略` : 'スクールライフ完全攻略';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titleKey]);

  const current = route.page;
  const tabCurrent: Record<string, boolean> = {
    home: current === 'home',
    teachers: current === 'teachers',
    activities: ['clubs', 'committees', 'saved'].includes(current),
    day: current === 'day',
  };

  return (
    <DetailProvider>
      <ScrollPencil />
      <AppShell
        height="auto"
        variant="surface"
        topNav={
          <TopNav
            label="メインメニュー"
            heading={
              <TopNavHeading
                heading="スクールライフ完全攻略"
                headingHref="#home"
                logo={<NavIcon icon={<Icon icon={AcademicCapIcon} />} />}
              />
            }
            startContent={NAV.map(([page, label, href]) => (
              <TopNavItem key={page} label={label} href={href} isSelected={current === page} />
            ))}
            endContent={
              <HStack gap={2} vAlign="center">
                <Button
                  label="探す"
                  variant="secondary"
                  icon={<MagnifyingGlassIcon width={16} height={16} />}
                  endContent={<span className="hide-narrow"><Kbd keys="/" /></span>}
                  onClick={() => setSearchOpen(true)}
                  aria-keyshortcuts="/"
                />
                <span className="hide-narrow">
                  <Button label="マイ手帳" variant="primary" href="notebook/" />
                </span>
              </HStack>
            }
          />
        }>
        <VStack gap={0} className="page">
          <Suspense fallback={<PencilLoader />}>
          {current === 'home' && <Home onSearch={() => setSearchOpen(true)} />}
          {current === 'teachers' && <Teachers mode={route.mode} axis={route.arg} />}
          {(current === 'clubs' || current === 'committees') &&
            (route.mode === 'quiz' ? <QuizPage key={current} type={current} /> : <Activities key={current} type={current} />)}
          {current === 'voices' && <Voices />}
          {current === 'about' && <About />}
          {current === 'saved' && <Saved />}
          {current === 'day' && <SchoolGuide mode={route.mode} arg={route.arg} />}
          {current === 'planner' && <PlannerIntro />}
          </Suspense>
        </VStack>
        <SiteFooter />
      </AppShell>

      {/* スマホ用：よく使うページへのタブ */}
      <nav className="tabbar" aria-label="よく使うページ">
        <TabLink href="#home" label="ホーム" icon={HomeIcon} on={HomeSolid} isCurrent={tabCurrent.home} />
        <TabLink href="#teachers" label="先生" icon={BookOpenIcon} on={BookSolid} isCurrent={tabCurrent.teachers} />
        <TabLink href="#clubs" label="部活・委員会" icon={TrophyIcon} on={TrophySolid} isCurrent={tabCurrent.activities} />
        <TabLink href="#day" label="まなびや" icon={BuildingLibraryIcon} on={BuildingLibrarySolid} isCurrent={tabCurrent.day} />
        <TabLink href="notebook/" label="手帳" icon={BookmarkSquareIcon} on={NotebookSolid} isCurrent={false} />
      </nav>

      <SearchPalette isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </DetailProvider>
  );
}

function TabLink({href, label, icon, on, isCurrent}: {
  href: string; label: string; icon: typeof HomeIcon; on: typeof HomeIcon; isCurrent: boolean;
}) {
  return (
    <a href={href} className="tabbar-link" aria-current={isCurrent ? 'page' : undefined}>
      <Icon icon={isCurrent ? on : icon} size="md" color={isCurrent ? 'accent' : 'secondary'} />
      <span>{label}</span>
    </a>
  );
}
