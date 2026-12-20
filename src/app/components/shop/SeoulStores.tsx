import { useState } from "react";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import { BRANCHES, STORE } from "../../../lib/store";
import { useShop } from "./ShopContext";

export default function SeoulStores() {
  const { t, lang } = useShop();
  const [activeId, setActiveId] = useState(BRANCHES[0].id);
  const active = BRANCHES.find((branch) => branch.id === activeId) ?? BRANCHES[0];

  return (
    <section id="stores" aria-labelledby="stores-heading" className="xl-section">
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head">
          <div>
            <span className="xl-kicker">{t("stores.kicker")}</span>
            <h2 id="stores-heading" className="xl-section__title">
              {t("home.stores.title")}
            </h2>
            <p className="xl-section__sub">{t("home.stores.sub")}</p>
          </div>
        </div>

        <div className="xl-stores">
          <div className="xl-stores__list">
            {BRANCHES.map((branch) => (
              <button
                key={branch.id}
                type="button"
                className={`xl-store${branch.id === activeId ? " is-active" : ""}`}
                aria-pressed={branch.id === activeId}
                onClick={() => setActiveId(branch.id)}
              >
                <PlaceOutlinedIcon className="xl-store__icon" aria-hidden="true" />
                <span className="xl-store__copy">
                  <span className="xl-store__name">{branch.name[lang]}</span>
                  <span className="xl-store__address">{branch.address[lang]}</span>
                  <span className="xl-store__note">{branch.note[lang]}</span>
                  <span className="xl-store__hours">
                    <ScheduleOutlinedIcon fontSize="inherit" aria-hidden="true" /> {STORE.hours[lang]}
                  </span>
                </span>
              </button>
            ))}
            <a
              className="xl-link"
              href={`https://map.naver.com/p/search/${encodeURIComponent(active.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("stores.directions")} · {active.name[lang]} <NorthEastIcon fontSize="inherit" />
            </a>
          </div>
          <div className="xl-stores__map">
            <iframe
              key={active.id}
              title={t("stores.mapTitle")}
              src={`https://www.google.com/maps?q=${encodeURIComponent(active.mapQuery)}&hl=${lang}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
