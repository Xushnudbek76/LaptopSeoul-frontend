import { createSelector } from "@reduxjs/toolkit";
import AvatarImage from "../../components/shop/AvatarImage";
import { useSelector } from "react-redux";
import { retrieveTopUsers } from "./selector";
import type { Member } from "../../../lib/types/member";
import { resolveAssetUrl } from "../../../lib/config";
import { useShop } from "../../components/shop/ShopContext";

const topUsersRetriever = createSelector(retrieveTopUsers, (topUsers) => ({ topUsers }));

export default function ActiveUsers() {
  const { topUsers } = useSelector(topUsersRetriever);
  const { t } = useShop();

  return (
    <section
      id="active-users"
      aria-labelledby="active-users-heading"
      className="xl-section xl-section--muted"
    >
      <div className="xl-container xl-section__inner">
        <div className="xl-section__head">
          <div>
            <h2 id="active-users-heading" className="xl-section__title">
              {t("home.users.title")}
            </h2>
            <p className="xl-section__sub">{t("home.users.sub")}</p>
          </div>
          <span className="xl-online">
            <span className="xl-online__dot" aria-hidden="true" />
            <span className="xl-mono">{t("home.users.count", { count: topUsers.length })}</span>
          </span>
        </div>

        {topUsers.length === 0 ? (
          <div className="xl-empty">{t("home.users.empty")}</div>
        ) : (
          <div className="xl-grid xl-grid--4">
            {topUsers.map((member: Member) => (
              <div key={member._id} className="xl-user">
                <div className="xl-user__info">
                  <div className="xl-user__avatar">
                    <AvatarImage
                      src={member.memberImage ? resolveAssetUrl(member.memberImage) : undefined}
                      name={member.memberNick}
                      alt={member.memberNick}
                      initialClassName="xl-user__initial"
                    />
                    <span className="xl-user__status" aria-hidden="true" />
                  </div>
                  <div className="xl-user__text">
                    <span className="xl-user__name">{member.memberNick}</span>
                    <span className="xl-user__role">
                      {member.memberDesc?.slice(0, 28) || t("home.users.default")}
                    </span>
                  </div>
                </div>
                <span className="xl-mono xl-blue">{t("home.users.points", { points: member.memberPoints ?? 0 })}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
