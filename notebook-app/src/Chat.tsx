import {decodeTimetable, timetableLink, timetableSummary} from './timetable-share';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  createChatClient,
  chatError,
  type Profile,
  type Room,
  type Message,
} from "./chat-store";
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Badge} from '@astryxdesign/core/Badge';
import {Token} from '@astryxdesign/core/Token';
import {Banner} from '@astryxdesign/core/Banner';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {Divider} from '@astryxdesign/core/Divider';
import {Avatar} from '@astryxdesign/core/Avatar';
import {Code} from '@astryxdesign/core/Code';
import {IconTile} from './IconTile';
import {Icon} from '@astryxdesign/core/Icon';
import {Spinner} from '@astryxdesign/core/Spinner';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {
  ChatBubbleLeftRightIcon, MagnifyingGlassIcon, ArrowLeftIcon, ClipboardDocumentIcon, Cog6ToothIcon, NoSymbolIcon, PaperAirplaneIcon,
} from '@heroicons/react/24/outline';
import "./chat.css";

type Props = {
  uid: string;
  onDraftChange: (dirty: boolean) => void;
  onBusy: (busy: boolean) => void;
  clientFactory?: typeof createChatClient;
};
const millis = (value: unknown) => {
  const v = value as { toMillis?: () => number };
  return typeof v?.toMillis === "function" ? v.toMillis() : 0;
};
const time = (value: unknown) => {
  const n = millis(value);
  return n
    ? new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        hour: "2-digit",
        minute: "2-digit",
      }).format(n)
    : "送信中";
};
const dateLabel = (value: unknown) => {
  const n = millis(value);
  return n
    ? new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        month: "long",
        day: "numeric",
        weekday: "short",
      }).format(n)
    : "";
};
const dayKey = (value: unknown) => {
  const n = millis(value);
  return n
    ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(n)
    : "";
};
const errorText = (e: unknown) => chatError(e).message;
const initial = (name: string) => Array.from(name || "?")[0];
const merge = (current: Message[], incoming: Message[]) => {
  const byId = new Map(current.map((m) => [m.id, m]));
  for (const m of incoming) byId.set(m.id, m);
  return [...byId.values()].sort(
    (a, b) =>
      millis(a.createdAt) - millis(b.createdAt) || a.id.localeCompare(b.id),
  );
};

export default function Chat({
  uid,
  onDraftChange,
  onBusy,
  clientFactory = createChatClient,
}: Props) {
  const client = useMemo(() => clientFactory(uid), [uid, clientFactory]);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined),
    [rooms, setRooms] = useState<Room[]>([]),
    [profiles, setProfiles] = useState<Record<string, Profile>>({}),
    [blocked, setBlocked] = useState<string[]>([]),
    [reads, setReads] = useState<Record<string, string>>({});
  const [roomsReady, setRoomsReady] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [notice, setNotice] = useState(""),
    [settings, setSettings] = useState(false),
    [name, setName] = useState(""),
    [profileBusy, setProfileBusy] = useState(false);
  const [search, setSearch] = useState(""),
    [searchBusy, setSearchBusy] = useState(false),
    [searched, setSearched] = useState(false),
    [results, setResults] = useState<Profile[]>([]),
    [actionBusy, setActionBusy] = useState(""),
    [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]),
    [messagesReady, setMessagesReady] = useState(false),
    [hasOlder, setHasOlder] = useState(false),
    [olderBusy, setOlderBusy] = useState(false),
    [draft, setDraft] = useState(""),
    [sending, setSending] = useState(false),
    [visible, setVisible] = useState(
      () => document.visibilityState === "visible",
    ),
    [wake, setWake] = useState(0),
    [atBottom, setAtBottom] = useState(true);
  const selectionRef = useRef<string | null>(selected);
  selectionRef.current = selected;
  const pending = useRef<{ id: string; text: string; roomId: string } | null>(
      null,
    ),
    mounted = useRef(true),
    searchSeq = useRef(0),
    feed = useRef<HTMLElement>(null),
    scrollBottom = useRef(true),
    restoreHeight = useRef<number | null>(null),
    readAttempt = useRef(""),
    firstBatch = useRef(true),
    latestWindow = useRef<string[] | null>(null),
    historySeq = useRef(0),
    composerForm = useRef<HTMLFormElement>(null);
  const room = rooms.find((r) => r.id === selected),
    otherUid = room?.members.find((id) => id !== uid),
    other = otherUid ? profiles[otherUid] : undefined,
    isBlocked = !!otherUid && blocked.includes(otherUid);
  const profileDirty = name.trim() !== (profile?.name || ""),
    hasDraft = !!draft.trim() || profileDirty || sending || profileBusy;
  function setError(key: string, e?: unknown) {
    setErrors((previous) => {
      const next = { ...previous };
      if (e) next[key] = errorText(e);
      else delete next[key];
      return next;
    });
  }
  useEffect(() => {
    mounted.current = true;
    const stops = [
      client.subscribeProfile(
        (p) => {
          setProfile(p);
          setError("profile");
        },
        (e) => setError("profile", e),
      ),
      client.subscribeRooms(
        (value) => {
          setRooms(value);
          setRoomsReady(true);
          setError("rooms");
        },
        (e) => {
          setRoomsReady(true);
          setError("rooms", e);
        },
      ),
      client.subscribeBlocks(
        (value) => {
          setBlocked(value);
          setError("blocks");
        },
        (e) => setError("blocks", e),
      ),
      client.subscribeReadState(
        (value) => {
          setReads(value);
          setError("reads");
        },
        (e) => setError("reads", e),
      ),
    ];
    return () => {
      mounted.current = false;
      searchSeq.current++;
      for (const stop of stops) stop();
      client.dispose();
    };
  }, [client]);
  useEffect(() => {
    onBusy(sending || profileBusy || !!actionBusy);
  }, [sending, profileBusy, actionBusy, onBusy]);
  useEffect(() => () => onBusy(false), [onBusy]);
  useEffect(() => {
    onDraftChange(hasDraft);
  }, [hasDraft, onDraftChange]);
  useEffect(() => () => onDraftChange(false), [onDraftChange]);
  useEffect(() => {
    if (profile && !settings) setName(profile.name);
  }, [profile, settings]);
  useEffect(() => {
    const change = () => setVisible(document.visibilityState === "visible"),
      focus = () => setWake((n) => n + 1);
    document.addEventListener("visibilitychange", change);
    window.addEventListener("focus", focus);
    return () => {
      document.removeEventListener("visibilitychange", change);
      window.removeEventListener("focus", focus);
    };
  }, []);
  const participantKey = Array.from(
    new Set(rooms.flatMap((r) => r.members).filter((id) => id !== uid)),
  )
    .sort()
    .join("|");
  useEffect(() => {
    let cancelled = false;
    const ids = participantKey.split("|").filter(Boolean);
    Promise.allSettled(ids.map((id) => client.getProfile(id))).then(
      (values) => {
        if (cancelled) return;
        setProfiles((previous) => {
          const next = { ...previous };
          for (const v of values)
            if (v.status === "fulfilled" && v.value)
              next[v.value.uid] = v.value;
          return next;
        });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [client, participantKey]);
  useEffect(() => {
    historySeq.current++;
    setOlderBusy(false);
    setMessages([]);
    setMessagesReady(false);
    setHasOlder(false);
    setError("messages");
    setError("history");
    firstBatch.current = true;
    latestWindow.current = null;
    scrollBottom.current = true;
    setAtBottom(true);
    restoreHeight.current = null;
    readAttempt.current = "";
    if (!selected || room?.status !== "accepted") return;
    return client.subscribeMessages(
      selected,
      (batch) => {
        const prior = latestWindow.current;
        const reset =
          prior !== null &&
          batch.length >= 50 &&
          !batch.some((m) => prior.includes(m.id));
        if (reset) {
          historySeq.current++;
          setOlderBusy(false);
          restoreHeight.current = null;
        }
        if (firstBatch.current || reset) {
          firstBatch.current = false;
          setHasOlder(batch.length >= 50);
        }
        latestWindow.current = batch.map((m) => m.id);
        setMessages((current) => merge(reset ? [] : current, batch));
        setMessagesReady(true);
        setError("messages");
      },
      (e) => {
        setMessagesReady(true);
        setError("messages", e);
      },
    );
  }, [client, selected, room?.status]);
  useLayoutEffect(() => {
    const el = feed.current;
    if (!el) return;
    if (restoreHeight.current !== null) {
      el.scrollTop += el.scrollHeight - restoreHeight.current;
      restoreHeight.current = null;
    } else if (scrollBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages]);
  useEffect(() => {
    const p = pending.current;
    if (!p || !messages.some((m) => m.id === p.id)) return;
    if (p.roomId === selected) {
      setDraft((current) => (current.trim() === p.text ? "" : current));
      pending.current = null;
      setError("send");
    }
  }, [messages, selected]);
  useEffect(() => {
    if (
      !room ||
      room.status !== "accepted" ||
      !visible ||
      !atBottom ||
      !messagesReady ||
      !room.lastMessageId ||
      !messages.some((m) => m.id === room.lastMessageId) ||
      reads[room.id] === room.lastMessageId
    )
      return;
    const token = room.id + ":" + room.lastMessageId;
    if (readAttempt.current === token) return;
    readAttempt.current = token;
    client
      .markRead(room.id, room.lastMessageId)
      .then(() => {
        if (mounted.current) setError("readUpdate");
      })
      .catch((e) => {
        readAttempt.current = "";
        if (mounted.current) setError("readUpdate", e);
      });
  }, [client, room, messages, messagesReady, visible, atBottom, reads, wake]);
  function openRoom(id: string | null) {
    if (id === selected) return;
    if (sending) {
      setNotice("送信が終わるまでお待ちください。");
      return;
    }
    if (
      draft.trim() &&
      !confirm("送信していない文章があります。破棄して別の画面へ移動しますか？")
    )
      return;
    setDraft("");
    pending.current = null;
    setSelected(id);
    setNotice("");
    setError("send");
  }
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (profileBusy) return;
    setProfileBusy(true);
    setError("profileSave");
    try {
      const p = await client.saveProfile(name);
      if (!mounted.current) return;
      setProfile(p);
      setName(p.name);
      setSettings(false);
      setNotice("チャット用の名前を保存しました。");
    } catch (e) {
      if (mounted.current) setError("profileSave", e);
    } finally {
      if (mounted.current) setProfileBusy(false);
    }
  }
  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchBusy || !search.trim()) return;
    const seq = ++searchSeq.current;
    setSearchBusy(true);
    setError("search");
    setSearched(false);
    try {
      const found = await client.searchUsers(search.trim());
      if (seq !== searchSeq.current || !mounted.current) return;
      setResults(found.filter((p) => p.uid !== uid));
      setSearched(true);
    } catch (e) {
      if (seq === searchSeq.current && mounted.current) setError("search", e);
    } finally {
      if (seq === searchSeq.current && mounted.current) setSearchBusy(false);
    }
  }
  async function request(other: Profile) {
    if (actionBusy) return;
    setActionBusy(other.uid);
    setError("request");
    try {
      const id = await client.requestChat(other);
      if (!mounted.current) return;
      setProfiles((p) => ({ ...p, [other.uid]: other }));
      openRoom(id);
      setNotice("チャットのリクエストを送りました。相手が承認すると話せます。");
    } catch (e) {
      if (mounted.current) setError("request", e);
    } finally {
      if (mounted.current) setActionBusy("");
    }
  }
  async function roomAction(action: "accept" | "decline") {
    if (!room || actionBusy) return;
    setActionBusy(room.id);
    setError("roomAction");
    try {
      if (action === "accept") await client.acceptRoom(room);
      else await client.declineRoom(room);
      if (mounted.current)
        setNotice(
          action === "accept"
            ? "リクエストを承認しました。"
            : "リクエストを閉じました。",
        );
    } catch (e) {
      if (mounted.current) setError("roomAction", e);
    } finally {
      if (mounted.current) setActionBusy("");
    }
  }
  async function toggleBlock(id: string, value: boolean) {
    if (actionBusy) return;
    if (
      value &&
      !confirm(
        "このユーザーをブロックしますか？互いに新しいメッセージを送れなくなります。",
      )
    )
      return;
    setActionBusy(id);
    setError("blockAction");
    try {
      await client.setBlocked(id, value);
      if (mounted.current)
        setNotice(
          value
            ? "ブロックしました。過去の会話は残ります。"
            : "ブロックを解除しました。",
        );
    } catch (e) {
      if (mounted.current) setError("blockAction", e);
    } finally {
      if (mounted.current) setActionBusy("");
    }
  }
  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (
      !room ||
      !other ||
      room.status !== "accepted" ||
      sending ||
      !draft.trim() ||
      isBlocked ||
      !messagesReady ||
      errors.messages
    )
      return;
    const text = draft.trim();
    if (text.length > 2000) return;
    const old = pending.current,
      id =
        old?.roomId === room.id && old.text === text
          ? old.id
          : client.newMessageId(room.id);
    pending.current = { id, text, roomId: room.id };
    setSending(true);
    setError("send");
    scrollBottom.current = true;
    try {
      await client.sendMessage(room.id, text, id);
      if (!mounted.current) return;
      setDraft((current) => (current.trim() === text ? "" : current));
      pending.current = null;
      setNotice("");
      composerForm.current?.querySelector('textarea')?.focus();
    } catch (e) {
      if (mounted.current && pending.current?.id === id) setError("send", e);
    } finally {
      if (mounted.current) setSending(false);
    }
  }
  async function loadOlder() {
    if (!room || olderBusy || !messages.length) return;
    setOlderBusy(true);
    setError("history");
    const id = room.id,
      cursor = messages[0],
      seq = ++historySeq.current;
    try {
      const older = await client.olderMessages(id, cursor);
      if (
        !mounted.current ||
        selectionRef.current !== id ||
        historySeq.current !== seq
      )
        return;
      restoreHeight.current = feed.current?.scrollHeight || null;
      scrollBottom.current = false;
      setMessages((current) => merge(current, older));
      setHasOlder(older.length >= 50);
    } catch (e) {
      if (
        mounted.current &&
        selectionRef.current === id &&
        historySeq.current === seq
      )
        setError("history", e);
    } finally {
      if (mounted.current && historySeq.current === seq) setOlderBusy(false);
    }
  }
  async function copyCode() {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profile.code);
      setNotice("自分のコードをコピーしました。");
    } catch {
      setNotice(
        "コピーできませんでした。表示されたコードを選択してコピーしてください。",
      );
    }
  }
  const sortedRooms = [...rooms].sort(
    (a, b) =>
      millis(b.lastMessageAt || b.createdAt) -
      millis(a.lastMessageAt || a.createdAt),
  );
  const incoming = rooms.filter(
    (r) =>
      r.status === "pending" &&
      r.recipient === uid &&
      !blocked.includes(r.initiator),
  );
  const totalUnread = rooms.filter(
    (r) =>
      r.status === "accepted" &&
      r.lastMessageId &&
      r.lastSender !== uid &&
      reads[r.id] !== r.lastMessageId &&
      !blocked.includes(r.members.find((m) => m !== uid) || ""),
  ).length;
  const globalErrors = Object.entries(errors).filter(
    ([key]) =>
      ![
        "search",
        "request",
        "profileSave",
        "send",
        "history",
        "messages",
        "roomAction",
        "blockAction",
      ].includes(key),
  );
  const err = (key: string) => (errors[key] ? <Banner status="error" title={errors[key]} collapsible={false} /> : null);
  const profileForm = (
    <form onSubmit={saveProfile}>
      <VStack gap={3}>
        <TextInput
          label="チャットで表示する名前"
          autoComplete="off"
          isRequired
          isDisabled={profileBusy}
          value={name}
          onChange={(v) => setName(v.slice(0, 24))}
          placeholder="例：ミント / 本名でなくてOK"
          description="2〜24文字"
        />
        <Text type="supporting" color="secondary">
          名前を登録すると、ログインした利用者がユーザー名やコードであなたを探せます。メールアドレスや手帳の記録は相手に表示されません。
        </Text>
        {err('profileSave')}
        <HStack gap={2} wrap="wrap">
          <Button
            type="submit"
            variant="primary"
            isLoading={profileBusy}
            isDisabled={name.trim().length < 2 || name.trim().length > 24}
            label={profile ? '名前を変更' : 'この名前でチャットをはじめる'}
          />
          {profile && (
            <Button
              label="閉じる"
              variant="ghost"
              isDisabled={profileBusy}
              onClick={() => {
                if (profileDirty && !confirm('名前の変更を破棄しますか？')) return;
                setName(profile.name);
                setSettings(false);
              }}
            />
          )}
        </HStack>
      </VStack>
    </form>
  );
  if (profile === undefined)
    return (
      <Card padding={6}>
        <VStack gap={3}>
          <HStack gap={2} vAlign="center"><Spinner label="チャットを開いています" size="sm" /><Heading level={2}>チャットを開いています…</Heading></HStack>
          {errors.profile && <Banner status="error" title={errors.profile} description="ページを再読込してお試しください。" collapsible={false} />}
        </VStack>
      </Card>
    );
  if (profile === null)
    return (
      <Card padding={6}>
        <VStack gap={4} maxWidth={560}>
          <IconTile icon={ChatBubbleLeftRightIcon} tone="orange" big />
          <VStack gap={1}>
            <Text type="label" color="accent" weight="semibold">友だちとチャット</Text>
            <Heading level={2}>学校のこと、気軽に話そう。</Heading>
            <Text type="body" color="secondary">時間割の確認も、持ち物の相談も。まずはチャット用の名前を決めましょう。</Text>
          </VStack>
          {profileForm}
          <HStack gap={1} wrap="wrap">
            {['名前・短いコードで探す', '相手の承認後に会話', 'ブロックに対応'].map((t) => <Token key={t} label={t} size="sm" />)}
          </HStack>
        </VStack>
      </Card>
    );
  const avatar = (n?: string) => <Avatar name={n || '?'} size="md" />;
  return (
    <VStack gap={4} as="section" aria-label="ユーザー同士のチャット" className={'chat-app ' + (selected ? 'chat-has-selection' : '')}>
      <Card padding={4}>
        <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
          <HStack gap={3} vAlign="center">
            {avatar(profile.name)}
            <VStack gap={0.5}>
              <Text type="label" color="secondary">チャットのプロフィール</Text>
              <Text type="large" weight="semibold">{profile.name}</Text>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Text type="supporting" color="secondary">あなたのコード</Text>
                <Code>{profile.code}</Code>
                <Button label="コピー" size="sm" variant="ghost" icon={<ClipboardDocumentIcon width={14} height={14} />} onClick={copyCode} />
              </HStack>
            </VStack>
          </HStack>
          <Button
            label="名前・ブロック設定"
            icon={<Cog6ToothIcon width={16} height={16} />}
            isDisabled={sending || profileBusy}
            aria-expanded={settings}
            onClick={() => {
              if (settings && profileDirty && !confirm('名前の変更を破棄しますか？')) return;
              setSettings((v) => !v);
            }}
          />
        </HStack>
      </Card>
      {settings && (
        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={2}>チャットの設定</Heading>
            {profileForm}
            <Divider />
            <Heading level={3}>ブロック中のユーザー</Heading>
            {blocked.length ? (
              <List hasDividers>
                {blocked.map((id) => (
                  <Item
                    key={id}
                    label={profiles[id]?.name || 'ユーザー'}
                    description={profiles[id]?.code || ''}
                    endContent={<Button label="解除" size="sm" variant="ghost" isDisabled={!!actionBusy} onClick={() => toggleBlock(id, false)} />}
                  />
                ))}
              </List>
            ) : (
              <Text type="supporting" color="secondary">ブロック中のユーザーはいません。</Text>
            )}
            {err('blockAction')}
          </VStack>
        </Card>
      )}
      <VStack gap={2} aria-live="polite">
        {notice && <Banner status="success" title={notice} collapsible={false} />}
        {globalErrors.map(([key, text]) => <Banner key={key} status="error" title={text} collapsible={false} />)}
      </VStack>
      <Grid columns={{minWidth: 300, max: 2}} gap={4} className="chat-shell">
        <Card padding={4} className="chat-directory">
          <VStack gap={3}>
            <form onSubmit={runSearch}>
              <HStack gap={2} vAlign="end">
                <StackItem size="fill">
                  <TextInput
                    label="友だちを探す"
                    description="ユーザー名は完全一致。コードは8文字です。"
                    autoComplete="off"
                    isDisabled={searchBusy}
                    placeholder="ユーザー名・8文字コード"
                    startIcon={MagnifyingGlassIcon}
                    value={search}
                    onChange={(v) => {
                      setSearch(v.slice(0, 32));
                      setSearched(false);
                    }}
                  />
                </StackItem>
                <Button type="submit" label="検索" isLoading={searchBusy} isDisabled={!search.trim()} />
              </HStack>
            </form>
            {err('search')}
            {err('request')}
            {searched && (
              <Card variant="muted" padding={3}>
                <VStack gap={2} as="section" aria-label="ユーザーの検索結果">
                  <HStack vAlign="center" hAlign="between">
                    <Heading level={3}>検索結果</Heading>
                    <Button
                      label="閉じる"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSearched(false);
                        setResults([]);
                        setSearch('');
                      }}
                    />
                  </HStack>
                  {results.length ? (
                    <List>
                      {results.map((p) => (
                        <Item
                          key={p.uid}
                          startContent={avatar(p.name)}
                          label={p.name}
                          description={p.code}
                          endContent={
                            <Button
                              size="sm"
                              label={blocked.includes(p.uid) ? 'ブロック中' : 'リクエスト'}
                              isDisabled={!!actionBusy || blocked.includes(p.uid)}
                              onClick={() => request(p)}
                            />
                          }
                        />
                      ))}
                    </List>
                  ) : (
                    <Text type="supporting" color="secondary">一致するユーザーが見つかりません。名前・コードを確認してください。</Text>
                  )}
                </VStack>
              </Card>
            )}
            <HStack vAlign="center" hAlign="between">
              <Heading level={2}>会話</Heading>
              {incoming.length ? <Badge variant="orange" label={`リクエスト ${incoming.length}`} />
                : totalUnread ? <Badge variant="blue" label={`未読 ${totalUnread}`} />
                : <Text type="supporting" color="secondary">名前やコードでつながる</Text>}
            </HStack>
            {!roomsReady ? (
              <HStack gap={2} vAlign="center"><Spinner label="会話を読み込んでいます" size="sm" /><Text type="supporting" color="secondary">会話を読み込んでいます…</Text></HStack>
            ) : sortedRooms.length ? (
              <List aria-label="会話一覧">
                {sortedRooms.map((r) => {
                  const peerId = r.members.find((id) => id !== uid) || '',
                    p = profiles[peerId],
                    blockedPeer = blocked.includes(peerId),
                    unread = r.status === 'accepted' && r.lastMessageId && r.lastSender !== uid && reads[r.id] !== r.lastMessageId && !blockedPeer;
                  return (
                    <Item
                      key={r.id}
                      isSelected={selected === r.id}
                      onClick={() => openRoom(r.id)}
                      startContent={avatar(p?.name)}
                      label={p?.name || 'ユーザー'}
                      description={
                        blockedPeer ? 'ブロック中'
                          : r.status === 'pending' ? (r.recipient === uid ? 'チャットのリクエストが届いています' : '承認を待っています')
                          : r.status === 'declined' ? 'リクエストは終了しました'
                          : timetableSummary(r.lastText) || 'メッセージを送ってみよう'
                      }
                      endContent={
                        <VStack gap={1} hAlign="end">
                          <Text type="supporting" color="secondary" hasTabularNumbers>{time(r.lastMessageAt || r.createdAt)}</Text>
                          {unread && <StatusDot variant="accent" label="未読あり" />}
                          {r.status === 'pending' && r.recipient === uid && !blockedPeer && <Badge variant="orange" label="確認" />}
                        </VStack>
                      }
                    />
                  );
                })}
              </List>
            ) : (
              <EmptyState
                isCompact
                icon={<Icon icon={MagnifyingGlassIcon} size="lg" color="secondary" />}
                title="最初の会話をはじめよう。"
                description="相手の名前かコードを入力して、リクエストを送れます。"
              />
            )}
            <Text type="supporting" color="secondary">予定・時間割・振り返りは共有されません。伝えたいことを、メッセージで送ってください。</Text>
          </VStack>
        </Card>
        <Card padding={0} className="chat-conversation">
          {!selected ? (
            <EmptyState
              icon={<Icon icon={ChatBubbleLeftRightIcon} size="lg" color="secondary" />}
              title="会話から、学校生活のヒントを。"
              description="一覧から会話を選ぶか、ユーザー名・コードで相手を探してください。知らない相手からのリクエストは、承認せず閉じられます。"
            />
          ) : !room ? (
            <EmptyState
              title="会話を読み込んでいます…"
              actions={<Button label="一覧に戻る" variant="ghost" onClick={() => openRoom(null)} />}
            />
          ) : (
            <VStack gap={0} height="100%">
              <HStack gap={3} vAlign="center" padding={3} className="chat-conversation-header">
                <IconButton label="会話一覧へ戻る" variant="ghost" icon={<Icon icon={ArrowLeftIcon} />} onClick={() => openRoom(null)} />
                {avatar(other?.name)}
                <StackItem size="fill">
                  <VStack gap={0}>
                    <Heading level={2}>{other?.name || 'ユーザー'}</Heading>
                    <Text type="supporting" color="secondary">{other?.code || 'プロフィールを読み込んでいます'}</Text>
                  </VStack>
                </StackItem>
                {otherUid && (
                  <Button
                    size="sm"
                    variant={isBlocked ? 'secondary' : 'ghost'}
                    label={isBlocked ? 'ブロック解除' : 'ブロック'}
                    icon={<NoSymbolIcon width={14} height={14} />}
                    isDisabled={!!actionBusy || sending}
                    onClick={() => toggleBlock(otherUid, !isBlocked)}
                  />
                )}
              </HStack>
              <Divider />
              {room.status === 'pending' ? (
                <VStack gap={3} padding={6}>
                  <Heading level={3}>{room.recipient === uid ? 'チャットのリクエストが届いています' : '相手の承認を待っています'}</Heading>
                  <Text type="body" color="secondary">
                    {room.recipient === uid
                      ? '名前とコードを確認してから承認してください。承認すると、互いにメッセージを送れるようになります。'
                      : '承認されるまでメッセージは送れません。'}
                  </Text>
                  <HStack gap={2} wrap="wrap">
                    {room.recipient === uid && !isBlocked && (
                      <Button variant="primary" label="承認して会話をはじめる" isDisabled={!!actionBusy || !other} onClick={() => roomAction('accept')} />
                    )}
                    <Button label={room.recipient === uid ? '承認せず閉じる' : 'リクエストを取り消す'} isDisabled={!!actionBusy} onClick={() => roomAction('decline')} />
                  </HStack>
                </VStack>
              ) : room.status === 'declined' ? (
                <VStack gap={2} padding={6}>
                  <Heading level={3}>このリクエストは終了しました。</Heading>
                  <Text type="body" color="secondary">会話をはじめるには、相手を検索してもう一度リクエストしてください。</Text>
                </VStack>
              ) : (
                <>
                  <section
                    className="chat-message-feed"
                    ref={feed as never}
                    role="log"
                    aria-label={`${other?.name || '相手'}とのメッセージ`}
                    aria-live="polite"
                    aria-relevant="additions"
                    onScroll={() => {
                      const el = feed.current;
                      if (el) {
                        const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
                        scrollBottom.current = bottom;
                        setAtBottom(bottom);
                      }
                    }}>
                    {hasOlder && (
                      <HStack hAlign="center">
                        <Button label="以前のメッセージを読む" size="sm" variant="ghost" isLoading={olderBusy} onClick={loadOlder} />
                      </HStack>
                    )}
                    {err('history')}
                    {!messagesReady ? (
                      <HStack gap={2} hAlign="center" vAlign="center"><Spinner label="メッセージを読み込んでいます" size="sm" /></HStack>
                    ) : !messages.length ? (
                      <VStack gap={1} hAlign="center" padding={6}>
                        <Text type="body" weight="semibold">会話がつながりました。</Text>
                        <Text type="supporting" color="secondary">最初のメッセージを送ってみよう。</Text>
                      </VStack>
                    ) : (
                      messages.map((m, i) => (
                        <VStack key={m.id} gap={2}>
                          {(i === 0 || dayKey(messages[i - 1].createdAt) !== dayKey(m.createdAt)) && (
                            <Divider label={dateLabel(m.createdAt)} />
                          )}
                          <article className={'chat-message ' + (m.senderId === uid ? 'is-own' : '')}>
                            <Text type="body" as="p" display="block">{timetableSummary(m.text)}</Text>
                            {decodeTimetable(m.text) && room && (
                              <a href={timetableLink(window.location.href, {room: room.id, sender: m.senderId})} target="_blank" rel="noopener noreferrer">
                                共有時間割を開く
                              </a>
                            )}
                            <Text type="supporting" color="inherit" hasTabularNumbers>
                              {time(m.createdAt)}
                              {m.senderId === uid ? ' ・送信済み' : ''}
                            </Text>
                          </article>
                        </VStack>
                      ))
                    )}
                    {errors.messages && <Banner status="error" title={errors.messages} description="ページを再読込してお試しください。" collapsible={false} />}
                  </section>
                  <Divider />
                  {isBlocked ? (
                    <Banner status="warning" container="section" title="このユーザーをブロックしています。過去の会話は残ります。" collapsible={false} />
                  ) : (
                    <form
                      ref={composerForm}
                      onSubmit={send}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing || (e.target as HTMLElement).tagName !== 'TEXTAREA') return;
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                          e.preventDefault();
                          void send();
                        }
                      }}>
                      <VStack gap={2} padding={3}>
                        <TextArea
                          label="メッセージ"
                          isLabelHidden
                          rows={3}
                          maxLength={2000}
                          placeholder="メッセージを書く…"
                          isDisabled={sending || !other || !messagesReady || !!errors.messages}
                          value={draft}
                          onChange={(v) => setDraft(v)}
                        />
                        <HStack gap={2} vAlign="center" hAlign="between">
                          <Text type="supporting" color="secondary" hasTabularNumbers>{draft.length} / 2000・Enterで改行（Ctrl/⌘＋Enterで送信）</Text>
                          <Button
                            type="submit"
                            variant="primary"
                            label="送信"
                            icon={<PaperAirplaneIcon width={16} height={16} />}
                            isLoading={sending}
                            isDisabled={!other || !draft.trim() || !messagesReady || !!errors.messages}
                          />
                        </HStack>
                        {errors.send && <Banner status="error" title={errors.send} description="文章は残っています。確認してもう一度送信してください。" collapsible={false} />}
                      </VStack>
                    </form>
                  )}
                </>
              )}
              {err('roomAction')}
              {err('blockAction')}
            </VStack>
          )}
        </Card>
      </Grid>
    </VStack>
  );
}
