import { useState } from "react";
import { Button, TextField, Typography, Avatar, CircularProgress } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { toast } from "sonner";
import { useGlobals } from "../../components/hooks/useGlobals";
import type { MemberUpdateInput } from "../../../lib/types/member";
import MemberService from "../../services/MemberService";
import { resolveAssetUrl } from "../../../lib/config";
import { useShop } from "../../components/shop/ShopContext";

export function Settings() {
  const { authMember, setAuthMember } = useGlobals();
  const [loading, setLoading] = useState(false);
  const { t } = useShop();
  const [image, setImage] = useState<string>(
    authMember?.memberImage ? resolveAssetUrl(authMember.memberImage) : "/icons/default-user.svg"
  );
  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>({
    memberNick: authMember?.memberNick ?? "",
    memberPhone: authMember?.memberPhone ?? "",
    memberAddress: authMember?.memberAddress ?? "",
    memberDesc: authMember?.memberDesc ?? "",
    memberImage: authMember?.memberImage ?? "",
  });

  const handleImageViewer = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["image/jpg", "image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      toast.error(t("member.imageType"));
      return;
    }
    setMemberUpdateInput((prev) => ({ ...prev, memberImage: file as unknown as string }));
    setImage(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    try {
      if (!authMember) {
        toast.error(t("common.loginFirst"));
        return;
      }
      if (!memberUpdateInput.memberNick || !memberUpdateInput.memberPhone) {
        toast.error(t("member.required"));
        return;
      }
      setLoading(true);
      const memberService = new MemberService();
      const result = await memberService.updateMember(memberUpdateInput);
      setAuthMember(result);
      if (result.memberImage) setImage(resolveAssetUrl(result.memberImage));
      toast.success(t("member.saved"));
    } catch (error) {
      console.log(error);
      toast.error(t("member.saveFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-settings">
      <div className="user-settings__avatar-row">
        <Avatar src={image} className="user-settings__avatar" />
        <div>
          <Typography className="user-settings__avatar-title">{t("member.photo")}</Typography>
          <Typography className="user-settings__avatar-copy">{t("member.photoHint")}</Typography>
          <Button
            component="label"
            size="small"
            startIcon={<CloudUploadIcon fontSize="small" />}
            className="user-settings__upload"
          >
            {t("member.upload")}
            <input type="file" hidden accept="image/*" onChange={handleImageViewer} />
          </Button>
        </div>
      </div>

      <TextField
        fullWidth
        label={t("member.nick")}
        variant="outlined"
        value={memberUpdateInput.memberNick}
        onChange={(e) => setMemberUpdateInput((prev) => ({ ...prev, memberNick: e.target.value }))}
        className="user-settings__field"
      />

      <div className="user-settings__row">
        <TextField
          fullWidth
          label={t("member.phone")}
          variant="outlined"
          value={memberUpdateInput.memberPhone}
          onChange={(e) =>
            setMemberUpdateInput((prev) => ({ ...prev, memberPhone: e.target.value }))
          }
          className="user-settings__field"
        />
        <TextField
          fullWidth
          label={t("member.address")}
          variant="outlined"
          value={memberUpdateInput.memberAddress}
          onChange={(e) =>
            setMemberUpdateInput((prev) => ({ ...prev, memberAddress: e.target.value }))
          }
          className="user-settings__field"
        />
      </div>

      <TextField
        fullWidth
        label={t("member.desc")}
        variant="outlined"
        multiline
        rows={3}
        value={memberUpdateInput.memberDesc}
        onChange={(e) => setMemberUpdateInput((prev) => ({ ...prev, memberDesc: e.target.value }))}
        className="user-settings__field"
      />

      <Button
        variant="contained"
        onClick={handleSubmit}
        disabled={loading}
        startIcon={loading ? <CircularProgress size={16} className="user-settings__spinner" /> : null}
        className="user-settings__submit"
      >
        {t("member.save")}
      </Button>
    </div>
  );
}
