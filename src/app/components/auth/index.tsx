import { useState } from "react";
import {
  Box,
  Modal,
  Fade,
  Backdrop,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import type { LoginInput, MemberInput } from "../../../lib/types/member";
import MemberService from "../../services/MemberService";
import { MemberType } from "../../../lib/enums/member.enum";
import { toast } from "sonner";
import { useGlobals } from "../hooks/useGlobals";
import { useShop } from "../shop/ShopContext";

const memberService = new MemberService();

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const { signupOpen, loginOpen, handleSignupClose, handleLoginClose } = props;
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setAuthMember } = useGlobals();
  const { t } = useShop();
  const [loginInput, setLoginInput] = useState<LoginInput>({
    memberNick: "",
    memberPassword: "",
  });

  const [signupInput, setSignupInput] = useState<MemberInput>({
    memberNick: "",
    memberPhone: "",
    memberPassword: "",
    memberType: MemberType.USER,
  });

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await memberService.login(loginInput);
      toast.success(t("auth.loggedIn"));
      handleLoginClose();
      setAuthMember(result);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error?.response?.data?.message ?? t("auth.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await memberService.signup(signupInput);
      toast.success(t("auth.signedUp"));
      handleSignupClose();
      setAuthMember(result);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error?.response?.data?.message ?? t("auth.signupFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        open={loginOpen}
        onClose={handleLoginClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 400, className: "auth-modal__backdrop" } }}
      >
        <Fade in={loginOpen}>
          <Box className="auth-modal__panel">
            <div className="auth-modal__header">
              <div>
                <div className="auth-modal__title">{t("auth.welcome")}</div>
                <div className="auth-modal__subtitle">{t("auth.signInSub")}</div>
              </div>
              <IconButton onClick={handleLoginClose} className="auth-modal__close" aria-label={t("auth.close")}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>

            <div className="auth-modal__fields">
              <TextField
                fullWidth
                label={t("auth.username")}
                variant="outlined"
                value={loginInput.memberNick}
                onChange={(e) => setLoginInput({ ...loginInput, memberNick: e.target.value })}
                className="auth-modal__field"
              />
              <TextField
                fullWidth
                label={t("auth.password")}
                variant="outlined"
                type={showPassword ? "text" : "password"}
                value={loginInput.memberPassword}
                onChange={(e) => setLoginInput({ ...loginInput, memberPassword: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="auth-modal__field"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        className="auth-modal__visibility"
                        aria-label={t("auth.showPassword")}
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {error && <div className="auth-modal__error">{error}</div>}

              <Button
                fullWidth
                variant="contained"
                disabled={loading}
                onClick={handleLogin}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} className="auth-modal__submit-spinner" />
                  ) : (
                    <LoginIcon />
                  )
                }
                className="auth-modal__submit"
              >
                {t("auth.signIn")}
              </Button>
            </div>
          </Box>
        </Fade>
      </Modal>

      <Modal
        open={signupOpen}
        onClose={handleSignupClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 400, className: "auth-modal__backdrop" } }}
      >
        <Fade in={signupOpen}>
          <Box className="auth-modal__panel">
            <div className="auth-modal__header">
              <div>
                <div className="auth-modal__title">{t("auth.create")}</div>
                <div className="auth-modal__subtitle">{t("auth.createSub")}</div>
              </div>
              <IconButton onClick={handleSignupClose} className="auth-modal__close" aria-label={t("auth.close")}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>

            <div className="auth-modal__fields">
              <TextField
                fullWidth
                label={t("auth.username")}
                variant="outlined"
                value={signupInput.memberNick}
                onChange={(e) => setSignupInput({ ...signupInput, memberNick: e.target.value })}
                className="auth-modal__field"
              />
              <TextField
                fullWidth
                label={t("auth.phone")}
                variant="outlined"
                value={signupInput.memberPhone}
                onChange={(e) => setSignupInput({ ...signupInput, memberPhone: e.target.value })}
                className="auth-modal__field"
              />
              <TextField
                fullWidth
                label={t("auth.password")}
                variant="outlined"
                type={showPassword ? "text" : "password"}
                value={signupInput.memberPassword}
                onChange={(e) => setSignupInput({ ...signupInput, memberPassword: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handleSignup()}
                className="auth-modal__field"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        className="auth-modal__visibility"
                        aria-label={t("auth.showPassword")}
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {error && <div className="auth-modal__error">{error}</div>}

              <Button
                fullWidth
                variant="contained"
                disabled={loading}
                onClick={handleSignup}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} className="auth-modal__submit-spinner" />
                  ) : (
                    <PersonAddIcon />
                  )
                }
                className="auth-modal__submit"
              >
                {t("auth.signUp")}
              </Button>
            </div>
          </Box>
        </Fade>
      </Modal>
    </>
  );
}
