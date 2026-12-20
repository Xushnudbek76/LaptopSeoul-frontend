import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

interface HeroProps {
  onSignup?: () => void;
}

export default function Hero({ onSignup }: HeroProps) {
  const { t } = useShop();
  const { authMember } = useGlobals();

  return (
    <section aria-labelledby="hero-heading" className="xl-hero">
      <video
        className="xl-hero__media"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        src="/video/x-laptop.mp4"
      />
      <div className="xl-hero__shade" aria-hidden="true" />
      <div className="xl-container xl-hero__inner">
        <div className="xl-hero__content">
          <span className="xl-tag xl-tag--red">{t("hero.tag")}</span>
          <h1 id="hero-heading" className="xl-hero__title">
            {t("hero.title")}
          </h1>
          <p className="xl-hero__copy">{t("hero.copy")}</p>
          <div className="xl-hero__actions">
            <button type="button" className="xl-btn xl-btn--red" onClick={() => scrollTo("most-popular")}>
              {t("hero.shop")}
              <ArrowForwardIcon fontSize="small" />
            </button>
            {authMember ? (
              <button
                type="button"
                className="xl-btn xl-btn--ghost-light"
                onClick={() => scrollTo("company-video")}
              >
                <PlayCircleOutlineIcon fontSize="small" />
                {t("hero.film")}
              </button>
            ) : (
              <button type="button" className="xl-btn xl-btn--ghost-light" onClick={onSignup}>
                <PersonAddAlt1OutlinedIcon fontSize="small" />
                {t("nav.signUp")}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
