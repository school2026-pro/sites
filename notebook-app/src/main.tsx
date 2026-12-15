import {PublicTimetablePage} from './PublicTimetable';
import {readPublicToken} from './public-timetable';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/fonts.css';
import './notebook.css';
import './playful.css';
import {startPlayful} from './playful';

document.body.classList.add('notebook-paper');
startPlayful();

import {useEffect, useMemo, useState, type FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
  sendEmailVerification, signOut, setPersistence, browserLocalPersistence, browserSessionPersistence, type User,
} from 'firebase/auth';
import {Theme} from '@astryxdesign/core/theme';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import jaJP from '@astryxdesign/core/locales/ja-JP.generated.js';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {VStack} from '@astryxdesign/core/Stack';
import {Center} from '@astryxdesign/core/Center';
import {Spinner} from '@astryxdesign/core/Spinner';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Button} from '@astryxdesign/core/Button';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Banner} from '@astryxdesign/core/Banner';
import {themes, defaultThemeSlug, themeModes} from './astryx-themes';
import {auth} from './firebase';
import {createPlannerApi} from './store';
import Planner, {type PlannerApi} from './Planner';

function errorMessage(error: unknown) {
  const code = (error as {code?: string})?.code;
  if (code === 'auth/invalid-email') return 'メールアドレスを確認してください。';
  if (code === 'auth/email-already-in-use') return 'このメールアドレスは登録済みです。ログインするか、パスワードを再設定してください。';
  if (code === 'auth/weak-password') return 'パスワードをもう少し長く、推測しにくいものにしてください。';
  if (code === 'auth/too-many-requests') return '操作が集中しています。少し時間をおいてからお試しください。';
  if (code === 'auth/network-request-failed') return '接続できませんでした。通信環境を確認してお試しください。';
  if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password'].includes(code || ''))
    return 'メールアドレスとパスワードを確認してください。';
  if (code === 'auth/operation-not-allowed') return '現在、このログイン方法は利用できません。時間をおいてお試しください。';
  return '処理できませんでした。通信環境を確認して、もう一度お試しください。';
}
const signedOutApi: PlannerApi = async () => {
  throw new Error('ログインしてからお使いください。');
};

type Mode = 'login' | 'register' | 'reset';

function AuthDialog({close}: {close: () => void}) {
  const [mode, setMode] = useState<Mode>('login'),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [confirmation, setConfirmation] = useState(''),
    [remember, setRemember] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  function changeMode(next: Mode) {
    setMode(next);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmation('');
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    if (!email.trim()) return setError('メールアドレスを入力してください。');
    if (mode !== 'reset' && !password) return setError('パスワードを入力してください。');
    if (mode === 'register' && password.length < 8) return setError('パスワードは8文字以上にしてください。');
    if (mode === 'register' && password !== confirmation) return setError('確認用パスワードが一致しません。');
    setBusy(true);
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice('該当するアカウントがあれば、再設定メールを送信します。迷惑メールも確認してください。');
      } else {
        await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
        if (mode === 'register') {
          const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
          // アカウント作成は成功している。確認メールの送信失敗は無視する
          await sendEmailVerification(credential.user).catch(() => {});
        } else await signInWithEmailAndPassword(auth, email.trim(), password);
        setPassword('');
        setConfirmation('');
        close();
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const title = mode === 'register' ? '自分の手帳をつくる' : mode === 'reset' ? 'パスワードを再設定' : '手帳にログイン';
  return (
    <Dialog isOpen onOpenChange={(open) => !open && !busy && close()} width={440} purpose="form">
      <form onSubmit={submit} noValidate>
        <VStack gap={4}>
          <DialogHeader title={title} subtitle="自分だけの手帳" onOpenChange={() => !busy && close()} />
          {mode !== 'reset' && (
            <SegmentedControl label="ログインか新規登録か" value={mode} onChange={(v) => changeMode(v as Mode)} layout="fill" isDisabled={busy}>
              <SegmentedControlItem value="login" label="ログイン" />
              <SegmentedControlItem value="register" label="新規登録" />
            </SegmentedControl>
          )}
          <Text type="supporting" color="secondary">自分のメールアドレスで利用できます。記録はアカウントごとに保存されます。</Text>
          <TextInput
            label="メールアドレス" type="email" autoComplete="email" hasAutoFocus isRequired
            value={email} onChange={setEmail} isDisabled={busy} inputMode="email" autoCapitalize="off"
          />
          {mode !== 'reset' && (
            <>
              <TextInput
                label="パスワード" type="password" isRequired isDisabled={busy}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                description={mode === 'register' ? '8文字以上。ほかのサービスとは別のものを使ってください。' : undefined}
                value={password} onChange={(v) => setPassword(v.slice(0, 128))}
              />
              {mode === 'register' && (
                <TextInput
                  label="パスワードをもう一度" type="password" isRequired isDisabled={busy} autoComplete="new-password"
                  value={confirmation} onChange={(v) => setConfirmation(v.slice(0, 128))}
                />
              )}
              <CheckboxInput
                label="この端末でログインを保持する"
                description="学校などの共用端末ではチェックせず、利用後にログアウトしてください。"
                value={remember} onChange={setRemember} isDisabled={busy}
              />
            </>
          )}
          {error && <Banner status="error" title={error} collapsible={false} />}
          {notice && <Banner status="success" title={notice} collapsible={false} />}
          <Button
            type="submit" variant="primary" size="lg" width="100%" isLoading={busy}
            label={mode === 'register' ? '登録して手帳をはじめる' : mode === 'reset' ? '再設定メールを送る' : 'ログイン'}
          />
          <Button
            variant="ghost" isDisabled={busy}
            label={mode === 'reset' ? 'ログインに戻る' : 'パスワードを忘れたとき'}
            onClick={() => changeMode(mode === 'reset' ? 'login' : 'reset')}
          />
        </VStack>
      </form>
    </Dialog>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(null),
    [ready, setReady] = useState(false),
    [showAuth, setShowAuth] = useState(false),
    [error, setError] = useState('');
  useEffect(
    () =>
      onAuthStateChanged(
        auth,
        (u) => {
          setUser(u);
          setReady(true);
          setError('');
          if (u) setShowAuth(false);
        },
        () => {
          setReady(true);
          setError('ログイン状態を確認できませんでした。再読込してください。');
        },
      ),
    [],
  );
  const api = useMemo(() => (user ? createPlannerApi(user.uid) : signedOutApi), [user?.uid]);
  useEffect(
    () => () => {
      if ('dispose' in api) (api as ReturnType<typeof createPlannerApi>).dispose();
    },
    [api],
  );
  if (!ready)
    return (
      <Center height="100dvh">
        <VStack gap={3} hAlign="center">
          <Spinner label="手帳を開いています" />
          <Text type="body" color="secondary">手帳を開いています…</Text>
        </VStack>
      </Center>
    );
  return (
    <>
      {error && <Banner status="error" title={error} container="section" collapsible={false} />}
      <Planner
        key={user?.uid || 'signed-out'}
        uid={user?.uid}
        signedIn={!!user}
        displayName="あなた"
        api={api}
        onSignIn={() => setShowAuth(true)}
        onSignOut={async () => {
          try {
            await signOut(auth);
          } catch (e) {
            throw new Error(errorMessage(e));
          }
        }}
      />
      {showAuth && !user && <AuthDialog close={() => setShowAuth(false)} />}
    </>
  );
}

const publicToken = readPublicToken(window.location.hash);
createRoot(document.getElementById('root')!).render(
  <InternationalizationProvider locale="ja-JP" messages={{'ja-JP': jaJP}}>
    <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'system'}>
      {publicToken ? <PublicTimetablePage token={publicToken} /> : <App />}
    </Theme>
  </InternationalizationProvider>,
);
