import { allowMotion, usePause } from "./MotionControl";
import { useState, useRef, useEffect } from "react";
import { base } from "./core";
import { folios, type Folio } from "./folios";
import { firstFolio } from "./chronicle";

const gallery = folios.map((f, i) => ({ f, i })).filter(({ f }) => f.image);
const path = (f: Folio) => base + "/folios/" + f.image + ".jpg";
const num = (n: number) => String(n).padStart(2, "0");

export function Viewer({ piece }: { piece: Folio }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, scale] = useState(1);
  const [point, move] = useState([50, 50]);
  const last = useRef([0, 0]);
  const [dragging, drag] = useState(false);
  const [x, y] = point;
  const bound = (v: number) => Math.max(0, Math.min(100, v));
  function reset() {
    scale(1);
    move([50, 50]);
    drag(false);
  }
  return (
    <>
      <button
        className="artOpen"
        aria-label={"Magnify " + piece.work}
        onClick={() => {
          reset();
          dialog.current?.showModal();
        }}
      >
        <img src={path(piece)} alt={piece.work} />
        <span aria-hidden="true">＋</span>
      </button>
      <dialog
        className="glass"
        ref={dialog}
        aria-label={piece.work}
        onClose={reset}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLInputElement) return;
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            move([
              bound(
                x +
                  (e.key === "ArrowRight" ? 8 : e.key === "ArrowLeft" ? -8 : 0),
              ),
              bound(
                y + (e.key === "ArrowDown" ? 8 : e.key === "ArrowUp" ? -8 : 0),
              ),
            ]);
          }
        }}
      >
        <div className="glassTop">
          <small>{piece.work}</small>
          <button onClick={() => dialog.current?.close()}>Close ×</button>
        </div>
        <div
          className="magnify"
          data-dragging={dragging}
          style={{ cursor: zoom === 1 ? "zoom-in" : "move" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            last.current = [e.clientX, e.clientY];
            drag(true);
            if (zoom === 1) {
              const box = e.currentTarget.getBoundingClientRect();
              move([
                bound((100 * (e.clientX - box.left)) / box.width),
                bound((100 * (e.clientY - box.top)) / box.height),
              ]);
              scale(2);
            }
          }}
          onPointerMove={(e) => {
            if (dragging) {
              const el = e.currentTarget;
              const dx = e.clientX - last.current[0],
                dy = e.clientY - last.current[1];
              last.current = [e.clientX, e.clientY];
              move(([px, py]) => [
                bound(px - (dx * 100) / (el.clientWidth * (zoom - 1 || 1))),
                bound(py - (dy * 100) / (el.clientHeight * (zoom - 1 || 1))),
              ]);
            }
          }}
          onPointerUp={() => drag(false)}
          onPointerCancel={() => drag(false)}
        >
          <img
            draggable={false}
            src={path(piece)}
            alt={piece.work}
            style={{
              transform: "scale(" + zoom + ")",
              transformOrigin: x + "% " + y + "%",
            }}
          />
        </div>
        <div className="glassFoot">
          <button onClick={reset}>Fit</button>
          <label>
            Zoom{" "}
            <input
              type="range"
              min="1"
              max="4"
              step=".25"
              value={zoom}
              onChange={(e) => scale(+e.target.value)}
            />
          </label>
          <output>{Math.round(zoom * 100)}%</output>
          <span>Drag or use arrow keys to pan</span>
        </div>
      </dialog>
    </>
  );
}
export function Gallery() {
  const [index, show] = useState(1);
  const { f, i } = gallery[index];
  const start = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const [playing, play] = useState(false);
  const remaining = useRef(0);
  usePause(play);
  function turn(d: number) {
    play(false);
    show((index + gallery.length + d) % gallery.length);
  }
  useEffect(() => {
    if (!playing) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) play(false);
    });
    observer.observe(stage.current!);
    const timeout = window.setTimeout(() => {
      if (--remaining.current > 0) show((index + 1) % gallery.length);
      else play(false);
    }, 7000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [playing, index]);
  return (
    <section
      className="salon"
      aria-label="Museum gallery"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("dialog")) return;
        if (e.key === "ArrowRight") turn(1);
        if (e.key === "ArrowLeft") turn(-1);
      }}
    >
      <div className="salonCopy">
        <a href="#History">← Full archive</a>
        <h1>
          Faith, ink
          <br />
          and <em>empire.</em>
        </h1>
        <small>THE FIFTEENTH CENTURY &nbsp; / &nbsp; 1401–1500</small>
        <p>
          Two languages share a page. A goddess holds two ears of maize. A
          printer counts his copies. What can a single object tell us about the
          people who made it?
        </p>
        <div className="row">
          <a className="cta" href={"#Event" + i}>
            Read this story ↗
          </a>
          <button
            className="plain"
            onClick={() =>
              document.querySelector(".artbook")?.scrollIntoView({
                block: "start",
                behavior: allowMotion() ? "smooth" : "instant",
              })
            }
          >
            All readings ↓
          </button>
        </div>
      </div>
      <div className="artStage" ref={stage} data-playing={playing}>
        <div
          className="artMount"
          onClickCapture={() => play(false)}
          onFocus={() => play(false)}
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if ((e.target as HTMLElement).closest("dialog")) return;
            const distance = e.changedTouches[0].clientX - start.current;
            if (Math.abs(distance) > 45) turn(distance > 0 ? -1 : 1);
          }}
        >
          <img
            className="echo"
            aria-hidden="true"
            alt=""
            key={"blur" + i}
            src={path(f)}
          />
          <div className="artFrame" key={i}>
            <Viewer piece={f} />
          </div>
        </div>
        <div className="galleryTitle">
          <button aria-label="Previous artwork" onClick={() => turn(-1)}>
            ←
          </button>
          <div aria-live={playing ? "off" : "polite"}>
            <small>
              {num(index + 1)} / {num(gallery.length)} &nbsp; · &nbsp;{" "}
              {f.tradition}
            </small>
            <h3>{f.title}</h3>
            <span>
              {f.image === 455250 ? "Illumination c. 1600 · text 1487" : f.date}{" "}
              · {f.place}
            </span>
          </div>
          <button aria-label="Next artwork" onClick={() => turn(1)}>
            →
          </button>
        </div>
        <div className="film">
          {gallery.map(({ f }, k) => (
            <button
              key={k}
              aria-label={"View " + f.title}
              aria-pressed={index === k}
              onClick={() => turn(k - index)}
            >
              <img src={path(f)} alt="" />
            </button>
          ))}
        </div>
        <div className="galleryFoot">
          <span className="museum">
            The Met · Open Access · Select artwork to magnify
          </span>
          <button
            className="showSlides"
            onClick={() => {
              remaining.current = gallery.length;
              play(!playing);
            }}
          >
            {playing ? "Pause gallery" : "Play gallery"}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Etching({ variant = 0 }: { variant?: number }) {
  return (
    <svg
      viewBox="0 0 180 120"
      className="engraving"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      <path d="M5 60H175M90 4V116" strokeDasharray="1 5" />
      <circle cx="90" cy="60" r="51" opacity=".55" />
      <circle cx="90" cy="60" r="55" strokeDasharray="1 4" />
      {Array.from({ length: 18 }, (_, i) => {
        const d = i - 8.5;
        switch (variant) {
          case 5:
            return (
              <circle
                key={i}
                cx="90"
                cy="60"
                r={7 + i * 2.36}
                strokeDasharray={2 + i * 0.35 + " 2"}
              />
            );
          case 6:
            return (
              <path
                key={i}
                d={
                  "M18 " +
                  (86 - d * 1.8) +
                  "C64 " +
                  (125 - d * 5) +
                  " 110 " +
                  d * 4 +
                  " 162 " +
                  (29 + d * 2)
                }
              />
            );
          case 7:
            return (
              <path key={i} d={"M22 83Q90 " + (-58 + i * 6) + " 158 83"} />
            );
          case 8:
            return (
              <rect
                key={i}
                x="55"
                y="25"
                width="70"
                height="70"
                transform={"rotate(" + i * 5 + " 90 60)"}
              />
            );

          case 0:
            return (
              <ellipse
                key={i}
                cx="90"
                cy="60"
                rx={14 + i * 2}
                ry="48"
                transform="rotate(24 90 60)"
              />
            );
          case 1:
            return (
              <path
                key={i}
                d={
                  "M20 " +
                  (60 + d * 3) +
                  " Q55 " +
                  (10 + d * 5) +
                  " 90 60 T160 " +
                  (60 - d * 3)
                }
              />
            );
          case 2:
            return (
              <ellipse
                key={i}
                cx="90"
                cy="60"
                rx="47"
                ry="19"
                transform={"rotate(" + i * 10 + " 90 60)"}
              />
            );
          case 3:
            return (
              <path
                key={i}
                d={
                  "M90 60L43 " +
                  (60 + d * 4) +
                  "L90 14L137 " +
                  (60 - d * 4) +
                  "Z"
                }
              />
            );
          default:
            return (
              <path
                key={i}
                d={
                  "M10 " +
                  (90 - i * 3) +
                  " Q55 " +
                  (71 - i * 3) +
                  " 90 " +
                  (95 - i * 3) +
                  " Q125 " +
                  (71 - i * 3) +
                  " 170 " +
                  (90 - i * 3)
                }
              />
            );
        }
      })}
      <circle cx="90" cy="60" r="3" fill="currentColor" />
    </svg>
  );
}
