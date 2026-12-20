import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Catalog } from "./core";
import { useResource } from "./resources";
import { indexEntries, matches } from "./searchIndex";

export default function Finder({
  pages,
  select,
}: {
  pages: string[];
  select: (place?: string, index?: number) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false),
    [q, set] = useState("");
  const { value, failed } = useResource<Catalog>(
    open ? "data/index" : undefined,
  );
  const items = useMemo(() => indexEntries(value), [value]);
  const results = useMemo(() => matches(items, q), [items, q]);
  function launch() {
    if (modal.current?.open) return;
    set("");
    setOpen(true);
  }
  useLayoutEffect(() => {
    if (open) {
      modal.current?.showModal();
      input.current?.focus();
    }
  }, [open]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input, textarea, select, [contenteditable]"))
      )
        return;
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
        e.key === "/"
      ) {
        if (document.querySelector("dialog[open]")) return;
        e.preventDefault();
        launch();
      }
    }
    function close() {
      modal.current?.close();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("hashchange", close);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("hashchange", close);
    };
  }, []);
  return (
    <>
      <button
        className="findButton"
        aria-label="Search ATLAS"
        aria-haspopup="dialog"
        onClick={launch}
        title="Search ATLAS (Ctrl or Command + K)"
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="10" cy="10" r="6.75" />
          <path d="M15 15L21 21" />
        </svg>
      </button>
      {open && (
        <dialog
          ref={modal}
          aria-label="Search the observatory"
          className="atlasIndex"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === modal.current) modal.current?.close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              modal.current?.close();
              return;
            }
            const links = Array.from(
              modal.current!.querySelectorAll<HTMLAnchorElement>(".results a"),
            );
            if (
              e.target === input.current &&
              e.key === "Enter" &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              links[0]?.click();
              return;
            }
            if (!["ArrowDown", "ArrowUp"].includes(e.key) || !links.length)
              return;
            const i = links.indexOf(e.target as HTMLAnchorElement);
            if (i === -1 && e.target !== input.current) return;
            e.preventDefault();
            if (i === 0 && e.key === "ArrowUp") input.current?.focus();
            else
              links[
                i === -1
                  ? e.key === "ArrowDown"
                    ? 0
                    : links.length - 1
                  : (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) %
                    links.length
              ].focus();
          }}
        >
          <div>
            <div className="findBox">
              <input
                type="search"
                autoComplete="off"
                aria-label="Find a place, indicator or story"
                placeholder="Find a place, indicator or story"
                maxLength={100}
                value={q}
                ref={input}
                onChange={(e) => {
                  set(e.target.value);
                  modal.current?.querySelector(".results")?.scrollTo(0, 0);
                }}
              />
              <button
                onClick={() => modal.current?.close()}
                aria-label="Close search"
              >
                ×
              </button>
            </div>
            <>
              {!q && (
                <div className="quick">
                  {pages.map((page) => (
                    <a
                      key={page}
                      href={"#" + page}
                      onClick={() => modal.current?.close()}
                    >
                      {page}
                    </a>
                  ))}
                </div>
              )}
              <small role="status">
                {!q
                  ? "Featured"
                  : results.length +
                    " " +
                    (results.length === 1 ? "result" : "results")}
              </small>
              {failed && (
                <p role="alert">
                  Country and indicator index unavailable. Reopen search to
                  retry.
                </p>
              )}
              <div className="results">
                {results.map((item) => (
                  <a
                    key={item.href + ":" + item.title}
                    href={item.href}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
                        return;
                      modal.current?.close();
                      select(item.place, item.measure);
                      if (item.href === location.hash) {
                        document.querySelector("main")?.focus();
                        window.scrollTo(0, 0);
                      }
                    }}
                  >
                    <span>{item.section}</span>
                    <div>
                      {item.title}
                      <small>{item.detail}</small>
                    </div>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
                {!results.length && (
                  <p>Try a country code, capital, subject or year.</p>
                )}
              </div>
            </>
          </div>
        </dialog>
      )}
    </>
  );
}
