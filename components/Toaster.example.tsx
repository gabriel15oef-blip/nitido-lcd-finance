import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { Example } from "@floot/examples";
import { Archive, BatteryFull, Heart, Link2, Shirt, Signal, Sparkles, Wifi } from "lucide-react";
import { ToasterView } from "./Toaster";
import { Button } from "./Button";
import { Switch } from "./Switch";
import { toast, type ToastItem } from "../helpers/toast";
import styles from "./Toaster.example.module.css";
import toasterStyles from "./Toaster.module.css";

const EMPTY_ITEMS: ToastItem[] = [];
// Matches the Toaster's own exit window (the island shrinking back into the pill).
const LEAVE_MS = 520;

/**
 * The live toast store, plus the notices just dismissed (kept for their exit
 * animation), the same way the global Toaster feeds ToasterView.
 */
function useLiveNotices() {
  const items = useSyncExternalStore(toast._store.subscribe, toast._store.getSnapshot, () => EMPTY_ITEMS);
  const prev = useRef<ToastItem[]>(EMPTY_ITEMS);
  const leaving = useRef(new Map<string, { item: ToastItem; since: number }>());
  const [tick, bump] = useReducer((n: number) => n + 1, 0);
  const live = new Set(items.map((i) => String(i.id)));
  const now = Date.now();
  for (const p of prev.current) {
    const id = String(p.id);
    if (!live.has(id) && !leaving.current.has(id)) leaving.current.set(id, { item: p, since: now });
  }
  leaving.current.forEach((v, id) => {
    if (live.has(id) || now - v.since >= LEAVE_MS) leaving.current.delete(id);
  });
  prev.current = items;
  const leavingItems = [...leaving.current.values()].map((v) => v.item);
  useEffect(() => {
    if (!leavingItems.length) return;
    const t = setTimeout(bump, LEAVE_MS);
    return () => clearTimeout(t);
  }, [leavingItems.length, tick]);
  return { items, leavingItems };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const SCENARIOS: { label: string; run: () => void }[] = [
  { label: "Short", run: () => toast("Marked as unread") },
  { label: "Success", run: () => toast.success("Saved to Looks") },
  { label: "Custom icon", run: () => toast("Link copied", { icon: <Link2 size={12} /> }) },
  {
    label: "Undo action",
    run: () =>
      toast("Outfit archived", {
        icon: <Archive size={11} />,
        action: { label: "Undo", onClick: () => toast("Outfit restored") },
      }),
  },
  {
    label: "Error + Retry",
    run: () =>
      toast.error("Couldn't send message", {
        action: { label: "Retry", onClick: () => toast.success("Sent") },
      }),
  },
  { label: "Warning", run: () => toast.warning("You're offline") },
  {
    label: "Long → banner",
    run: () =>
      toast.error("Couldn't sync your outfit board", {
        description: "Check your connection and try again. Your changes are saved on this device.",
        action: { label: "Retry", onClick: () => toast.success("Synced") },
      }),
  },
  {
    label: "Loading → done",
    run: () =>
      toast.promise(wait(1800), { loading: "Uploading look.jpg…", success: "Uploaded", error: "Upload failed" }),
  },
  {
    label: "Burst of 3",
    run: async () => {
      toast.success("Link copied");
      await wait(350);
      toast("Outfit archived", { icon: <Archive size={11} />, action: { label: "Undo", onClick: () => toast("Restored") } });
      await wait(350);
      toast.error("Couldn't send message", { action: { label: "Retry", onClick: () => toast.success("Sent") } });
    },
  },
  { label: "Sticky (no timeout)", run: () => toast.info("A new version is available", { duration: Infinity }) },
];

const LOOKS = [
  { name: "Weekend linen", tag: "Spring", hue: 28 },
  { name: "Office layers", tag: "Work", hue: 215 },
  { name: "Gallery night", tag: "Evening", hue: 330 },
  { name: "Rain-ready", tag: "Outdoor", hue: 160 },
];

/**
 * A temporary iPhone 15 frame (393×852, island top 11px) that draws every live
 * notice as the Dynamic Island, so the native look can be tried on the web.
 */
function IphoneSimulator() {
  const { items, leavingItems } = useLiveNotices();
  const [hidePageCapsule, setHidePageCapsule] = useState(true);
  const islandBusy = items.length > 0;
  const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, "");

  return (
    <div className={styles.simulator}>
      {/* While this is on, the page's own capsule steps aside so each notice shows once, in the phone. */}
      {hidePageCapsule && (
        <style>{`.${toasterStyles.region}:not(.${toasterStyles.inline}){display:none !important}`}</style>
      )}

      <div className={styles.phone}>
        <div className={styles.screen}>
          <div className={[styles.statusBar, islandBusy ? styles.statusBarHidden : ""].join(" ")}>
            <span className={styles.clock}>{time}</span>
            <span className={styles.statusIcons}>
              <Signal size={15} strokeWidth={2.5} />
              <Wifi size={15} strokeWidth={2.5} />
              <BatteryFull size={20} strokeWidth={2} />
            </span>
          </div>

          <span className={styles.pill} aria-hidden />
          <div className={styles.islandLayer}>
            <ToasterView items={items} leavingItems={leavingItems} dynamic inline islandTop={11} />
          </div>

          <div className={styles.app}>
            <div className={styles.appHeader}>
              <span className={styles.appTitle}>Looks</span>
              <Sparkles size={18} />
            </div>
            <div className={styles.looks}>
              {LOOKS.map((look) => (
                <button
                  key={look.name}
                  type="button"
                  className={styles.look}
                  onClick={() => toast.success(`Saved “${look.name}”`, { icon: <Heart size={11} /> })}
                >
                  <span className={styles.lookImage} style={{ background: `hsl(${look.hue} 45% 82%)` }}>
                    <Shirt size={28} color={`hsl(${look.hue} 40% 35%)`} />
                  </span>
                  <span className={styles.lookName}>{look.name}</span>
                  <span className={styles.lookTag}>{look.tag}</span>
                </button>
              ))}
            </div>
            <p className={styles.appHint}>Tap a look to save it.</p>
          </div>
          <span className={styles.homeIndicator} aria-hidden />
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Raise a notice</span>
          <div className={styles.buttons}>
            {SCENARIOS.map((s) => (
              <Button key={s.label} size="sm" variant="outline" onClick={s.run}>
                {s.label}
              </Button>
            ))}
          </div>
        </div>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Dismiss</span>
          <div className={styles.buttons}>
            <Button size="sm" variant="ghost" onClick={() => toast.dismiss()}>
              Dismiss all
            </Button>
          </div>
          <ul className={styles.tips}>
            <li>Tap a single notice to dismiss it (a clipped banner unfolds first).</li>
            <li>Tap or hover a stack to open it; tap a row to dismiss that one.</li>
            <li>Swipe up on the island: folded, it dismisses; open, it folds back.</li>
            <li>Hovering pauses every timer.</li>
          </ul>
        </div>
        <label className={styles.switchRow}>
          <Switch checked={hidePageCapsule} onCheckedChange={setHidePageCapsule} />
          Show notices only in the phone
        </label>
        <span className={styles.live}>
          {items.length} live notice{items.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

let version = 0;
const notice = (item: Omit<ToastItem, "version" | "duration"> & { duration?: number }): ToastItem => ({
  duration: Infinity,
  version: ++version,
  ...item,
});

const noop = () => {};

const TONES: { title: string; item: ToastItem }[] = [
  { title: "Default", item: notice({ id: "t-default", tone: "default", title: "Marked as unread" }) },
  { title: "Success", item: notice({ id: "t-success", tone: "success", title: "Saved" }) },
  { title: "Error", item: notice({ id: "t-error", tone: "error", title: "Couldn't send message" }) },
  { title: "Warning", item: notice({ id: "t-warning", tone: "warning", title: "You're offline. Changes will sync later" }) },
  { title: "Info", item: notice({ id: "t-info", tone: "info", title: "A new version is available" }) },
  { title: "Loading", item: notice({ id: "t-loading", tone: "loading", title: "Uploading roadmap.pdf…" }) },
];

const withAction = notice({
  id: "t-undo",
  tone: "default",
  icon: <Archive size={11} />,
  title: "#design archived",
  action: { label: "Undo", onClick: noop },
});

const errorWithAction = notice({
  id: "t-retry",
  tone: "error",
  title: "Couldn't send message",
  action: { label: "Retry", onClick: noop },
});

const withDescription = notice({
  id: "t-desc",
  tone: "success",
  title: "Invite sent",
  description: "jane@example.com will get an email in a minute",
});

const customIcon = notice({ id: "t-icon", tone: "default", icon: <Link2 size={12} />, title: "Link copied" });

const longTitle = notice({
  id: "t-long",
  tone: "default",
  title: "This notice is far too long to fit on one line, so the end of it is cut off with an ellipsis rather than wrapping",
});

const longIsland = notice({
  id: "t-long-island",
  tone: "error",
  title: "Couldn't sync your outfit board",
  description: "Check your connection and try again. Your changes are saved on this device.",
  action: { label: "Retry", onClick: noop },
});

// Oldest first, as the toast store keeps them: the last one is in front.
const stack: ToastItem[] = [
  notice({ id: "s-1", tone: "success", title: "Link copied" }),
  notice({ id: "s-2", tone: "default", icon: <Archive size={11} />, title: "#design archived", action: { label: "Undo", onClick: noop } }),
  notice({ id: "s-3", tone: "error", title: "Couldn't send message", action: { label: "Retry", onClick: noop } }),
];

function TryIt() {
  return (
    <div className={styles.buttons}>
      <Button variant="outline" onClick={() => toast("Marked as unread")}>
        Default
      </Button>
      <Button variant="outline" onClick={() => toast.success("Saved")}>
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Couldn't send message", {
            action: { label: "Retry", onClick: () => toast.success("Sent") },
          })
        }
      >
        Error with Retry
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast("Task deleted", {
            description: "Fix the login redirect",
            action: { label: "Undo", onClick: () => toast("Task restored") },
          })
        }
      >
        Undo
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
            loading: "Uploading roadmap.pdf…",
            success: "Uploaded",
            error: "Upload failed",
          })
        }
      >
        Loading, then done
      </Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
    </div>
  );
}

export default function ToasterShowcase() {
  return (
    <>
      <h1>Toaster</h1>
      <p>
        The app's notification surface: a compact capsule at the top centre of the screen that confirms
        an action, reports a failure, or offers a single follow-up such as Undo or Retry. Show one by
        calling <code>toast</code> from <code>helpers/toast</code>, anywhere in the app. The Toaster that
        renders them is already mounted by the global providers.
      </p>
      <ul>
        <li>
          <code>toast("Marked as unread")</code>, <code>toast.success</code>, <code>.error</code>,{" "}
          <code>.warning</code>, <code>.info</code>, <code>.loading</code>
        </li>
        <li>
          Options: <code>description</code> (one short line), <code>action</code> (
          <code>{"{ label, onClick }"}</code>), <code>icon</code>, <code>duration</code>, <code>id</code>
        </li>
        <li>
          <code>toast.promise(work, {"{ loading, success, error }"})</code> shows a spinner until the
          promise settles; re-using an <code>id</code> replaces a notice in place.
        </li>
        <li>
          Notices last 3.5 seconds (6 with an action or an error); <code>loading</code> stays until
          replaced or dismissed. Nothing expires while the pointer is over them.
        </li>
      </ul>

      <h2>iPhone simulator</h2>
      <p>
        A temporary iPhone 15 frame that draws every live notice as the Dynamic Island, the way the
        native app does. Raise notices with the buttons (or tap a look in the fake app), then tap,
        hover or swipe the island to see how they stack and get dismissed.
      </p>
      <Example title="Interactive Dynamic Island" width={820}>
        <IphoneSimulator />
      </Example>

      <h2>Try it</h2>
      <p>These raise real notices at the top of the preview.</p>
      <Example title="Live notices" description="Each button calls toast() as app code would.">
        <TryIt />
      </Example>

      <h2>Tones</h2>
      <div className={styles.grid}>
        {TONES.map(({ title, item }) => (
          <Example key={title} title={title} width={360}>
            <ToasterView items={[item]} inline />
          </Example>
        ))}
      </div>

      <h2>Content</h2>
      <div className={styles.grid}>
        <Example title="With an action" description="One action at most. Clicking it also dismisses the notice." width={360}>
          <ToasterView items={[withAction]} inline />
        </Example>
        <Example title="Error with Retry" width={360}>
          <ToasterView items={[errorWithAction]} inline />
        </Example>
        <Example title="With a description" width={360}>
          <ToasterView items={[withDescription]} inline />
        </Example>
        <Example title="Custom icon" width={360}>
          <ToasterView items={[customIcon]} inline />
        </Example>
        <Example title="Title too long" description="One line only: the rest is cut off." width={360}>
          <ToasterView items={[longTitle]} inline />
        </Example>
      </div>

      <h2>Several at once</h2>
      <p>
        Only the newest notice shows, with a small "N more" pill under it whose dots give the tones of
        the next few. Tapping or hovering the stack fans it out so each one can be read, actioned or
        swiped away; clearing the front one brings the next forward.
      </p>
      <div className={styles.grid}>
        <Example title="Stack, folded" width={420}>
          <ToasterView items={stack} inline />
        </Example>
        <Example title="Stack, fanned out" width={420}>
          <ToasterView items={stack} inline defaultExpanded />
        </Example>
      </div>

      <h2>Joined to the Dynamic Island</h2>
      <p>
        In the native iPhone app, on a phone with a Dynamic Island, the notices are the island itself.
        Folded, the pill widens sideways: the icon (and +N for a stack) left of the camera, the title
        right of it. A title too long for that slot drops the island down into a banner instead, with
        the whole message (and its description) wrapped under the camera. A single notice already shows everything, so tapping it dismisses it (a banner
        cut off by its line clamp unfolds in place first). A stack opens on tap, or hover with a mouse,
        into a panel listing every notice with its description and action; tap a row to dismiss it.
        Swipe up on the island to put it away: folded, that dismisses it; open, it folds back up.
      </p>
      <div className={styles.grid}>
        <Example title="One notice, compact" width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={[customIcon]} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="Short with an action, one row" description="The action sits left of the camera, beside the icon." width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={[withAction]} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="Error with an action" width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={[errorWithAction]} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="Long message, banner" description="Too long to fit beside the camera, so the island drops down and wraps it." width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={[longTitle]} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="Long message with description and action" width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={[longIsland]} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="A stack, compact" width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={stack} inline dynamic islandTop={11} />
          </div>
        </Example>
        <Example title="A stack, opened" width={420}>
          <div className={styles.phoneTop}>
            <span className={styles.pill} aria-hidden />
            <ToasterView items={stack} inline dynamic islandTop={11} defaultExpanded />
          </div>
        </Example>
      </div>
    </>
  );
}
