import { useEffect, useRef } from "react";
import type { Work } from "../App";

type Props = {
  works: Work[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

export function Lightbox({ works, selectedId, onSelect, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const index = works.findIndex((work) => work.id === selectedId);
  const work = works[index];

  useEffect(() => {
    const dialog = dialogRef.current!;
    let touchY = 0;
    const shouldContain = (target: EventTarget | null, deltaY: number) => {
      const atTop = dialog.scrollTop <= 0 && deltaY < 0;
      const atBottom = Math.ceil(dialog.scrollTop + dialog.clientHeight) >= dialog.scrollHeight && deltaY > 0;
      return target === dialog || atTop || atBottom;
    };
    const wheel = (event: WheelEvent) => { if (shouldContain(event.target, event.deltaY)) event.preventDefault(); };
    const touchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? 0; };
    const touchMove = (event: TouchEvent) => {
      const nextY = event.touches[0]?.clientY ?? touchY;
      if (shouldContain(event.target, touchY - nextY)) event.preventDefault();
      touchY = nextY;
    };
    if (!dialog.open) dialog.showModal();
    dialog.addEventListener("wheel", wheel, { passive: false });
    dialog.addEventListener("touchstart", touchStart, { passive: true });
    dialog.addEventListener("touchmove", touchMove, { passive: false });
    return () => {
      dialog.removeEventListener("wheel", wheel);
      dialog.removeEventListener("touchstart", touchStart);
      dialog.removeEventListener("touchmove", touchMove);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current!;
    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  if (!work) return null;
  const move = (direction: number) => onSelect(works[(index + direction + works.length) % works.length].id);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightbox-title"
      aria-describedby="lightbox-description"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      data-work-id={work.id}
      data-work-index={index}
    >
      <div className="lightbox-shell">
        <div className="lightbox-topline">
          <span>作品 {String(index + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}</span>
          <form method="dialog">
            <button className="icon-button close-button" value="close" aria-label="关闭作品详情" autoFocus>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
          </form>
        </div>
        <div className="lightbox-content">
          <div className="lightbox-image-wrap">
            <img src={work.image} alt={`${work.title}，${work.medium}，${work.year}`} width="1200" height="900" />
          </div>
          <div className="lightbox-info">
            <p className="work-kicker">{work.medium} · {work.year}</p>
            <h2 id="lightbox-title">{work.title}</h2>
            <p className="work-english">{work.englishTitle}</p>
            <p id="lightbox-description">{work.description}</p>
            <dl className="work-specs">
              <div><dt>生成种子</dt><dd>{work.seed}</dd></div>
              <div><dt>原始尺寸</dt><dd>{work.dimensions}</dd></div>
              <div><dt>创作方式</dt><dd>原创程序 SVG / Chromium 渲染</dd></div>
            </dl>
          </div>
        </div>
        <div className="lightbox-bottomline">
          <p>使用 ← → 切换，Escape 关闭</p>
          <div className="lightbox-nav">
            <button type="button" className="text-button" onClick={() => move(-1)} aria-label="上一件作品">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m6-6l-6 6 6 6" /></svg>上一件
            </button>
            <button type="button" className="text-button" onClick={() => move(1)} aria-label="下一件作品">
              下一件<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
