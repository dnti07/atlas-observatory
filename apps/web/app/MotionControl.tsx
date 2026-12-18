import { useEffect, useState } from "react";

export function MotionControl() {
  const [paused, pause] = useState(false);
  useEffect(() => {
    const saved = () => {
      try {
        return localStorage.getItem("atlas-motion") === "off";
      } catch {
        return false;
      }
    };
    const sync = () => pause(saved());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("still", paused);
    if (paused) window.dispatchEvent(new Event("atlas:pause"));
  }, [paused]);
  const label = paused ? "Resume animations" : "Pause animations";
  return (
    <button
      className="motionControl"
      aria-label={label}
      title={label}
      onClick={() => {
        try {
          localStorage.setItem("atlas-motion", paused ? "on" : "off");
        } catch {}
        pause(!paused);
      }}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={paused ? "M3 1L14 8 3 15Z" : "M4 2h2v12H4zM10 2h2v12h-2z"} />
      </svg>
    </button>
  );
}
export function allowMotion() {
  return (
    !document.documentElement.classList.contains("still") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function usePause(stop: (playing: boolean) => void) {
  useEffect(() => {
    const pause = () => stop(false);
    const onTab = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onTab);
    window.addEventListener("atlas:pause", pause);
    return () => {
      document.removeEventListener("visibilitychange", onTab);
      window.removeEventListener("atlas:pause", pause);
    };
  }, [stop]);
}
