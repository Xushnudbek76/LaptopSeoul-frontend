import { useRef, useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";

import type { TKey } from "../../../lib/i18n";
import { useShop } from "../../components/shop/ShopContext";

const chapters: { title: TKey; detail: TKey }[] = [
  { title: "home.video.ch1", detail: "home.video.ch1d" },
  { title: "home.video.ch2", detail: "home.video.ch2d" },
  { title: "home.video.ch3", detail: "home.video.ch3d" },
];

export default function CompanyVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const { t } = useShop();

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = false;
      void video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <section
      id="company-video"
      aria-labelledby="company-video-heading"
      className="xl-section xl-section--dark"
    >
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head xl-section__head--dark">
          <div>
            <span className="xl-tag xl-tag--red">{t("home.video.tag")}</span>
            <h2 id="company-video-heading" className="xl-section__title">
              {t("home.video.title")}
            </h2>
          </div>
          <span className="xl-mono xl-muted-dark">{t("home.video.caption")}</span>
        </div>

        <div className="xl-video">
          <div className="xl-video__frame">
            {/* Video: "Close-up Footage Of A Personal Laptop" by Foysal Ahmed,
                https://www.pexels.com/video/4201993/ (Pexels License, no attribution required).
                See public/video/README.md. */}
            <video
              ref={videoRef}
              className="xl-video__media"
              src="/video/x-laptop.mp4"
              loop
              muted
              playsInline
              preload="metadata"
              onEnded={() => setPlaying(false)}
            />
            <div className={`xl-video__overlay${playing ? " is-playing" : ""}`}>
              <button type="button" className="xl-btn xl-btn--red xl-btn--lg" onClick={togglePlay}>
                {playing ? <PauseIcon /> : <PlayArrowIcon />}
                {playing ? t("home.video.pause") : t("home.video.play")}
              </button>
            </div>
          </div>

          <div className="xl-video__card">
            <h3 className="xl-video__title">{t("home.video.cardTitle")}</h3>
            <p className="xl-video__copy">{t("home.video.cardCopy")}</p>
            <div className="xl-video__chapters">
              {chapters.map((chapter) => (
                <div key={chapter.title} className="xl-video__chapter">
                  <span>{t(chapter.title)}</span>
                  <span className="xl-mono xl-muted-dark">{t(chapter.detail)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
