import { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Menu as MuiMenu,
  MenuItem,
  Divider,
  useScrollTrigger,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Menu,
  X,
  TrendingUp,
  User,
  Mail,
  Lock,
  Info,
  LogOut,
} from "lucide-react";
import { COLORS } from "../../constants/colors";
import { PrimaryButton } from "../ui/Button";
import { useAuthStore } from "../../store/authStore";
import { AuthService } from "../../features/auth/services/AuthService"; // adjust path

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Dashboard", href: "/dashboard" },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const location = useLocation();
  const [lastY, setLastY] = useState(0);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const accessToken = useAuthStore((state) => state.accessToken);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const profileMenuOpen = Boolean(profileAnchorEl);

  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 20 });

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y < lastY || y < 60);
      setLastY(y);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastY]);

  // checking whether the access token exists or not
  useEffect(() => {
    if (!accessToken) {
      AuthService.refresh()
        .then((res) => {
          const token = res?.data?.accessToken || res?.accessToken;
          if (token) setAccessToken(token);
        })
        .catch(() => {});
    }
  }, []);

  const handleAnchor = (href) => {
    setDrawerOpen(false);

    if (href.startsWith("/")) {
      navigate(href);
    } else if (href.startsWith("#")) {
      if (location.pathname === "/") {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate(`/${href}`);
      }
    }
  };

  const handleProfileClick = (e) => setProfileAnchorEl(e.currentTarget);
  const handleProfileMenuClose = () => setProfileAnchorEl(null);

  const handleProfileNav = (path) => {
    handleProfileMenuClose();
    navigate(path);
  };

  const handleLogout = async () => {
    handleProfileMenuClose();
    try {
      await AuthService.logout();
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <AppBar
        elevation={0}
        sx={{
          background: COLORS.HEADER_FOOTER_BG_COLOR,
          backdropFilter: scrolled ? "blur(24px)" : "none",
          transition:
            "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.4s ease, backdrop-filter 0.4s ease",
          transform: visible ? "translateY(0)" : "translateY(-100%)",
          borderBottom: "1px solid",
          borderImage: scrolled
            ? "linear-gradient(90deg, transparent, rgba(0,200,150,0.3) 20%, rgba(59,130,246,0.3) 80%, transparent) 1"
            : "linear-gradient(90deg, transparent, transparent) 1",
          boxShadow: scrolled ? "0 10px 40px -10px rgba(0,0,0,0.7)" : "none",
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              alignItems: "center",
              py: scrolled ? 1.2 : 2,
              transition: "padding 0.3s ease",
            }}
          >
            <Box
              component={Link}
              to="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                textDecoration: "none",
                justifySelf: "start",
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  background: COLORS.BUTTON_COLOR,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <TrendingUp
                  size={19}
                  color={COLORS.BUTTON_TEXT_COLOR}
                  strokeWidth={2.5}
                />
              </Box>
              {!isMobile && (
                <Box
                  component="span"
                  sx={{
                    fontSize: "1.25rem",
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    background: COLORS.LOGO_TEXT_COLOR,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  QuantBack
                </Box>
              )}
            </Box>

            {!isMobile ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  justifySelf: "center",
                }}
              >
                {NAV_LINKS.map((link) => {
                  const isInternalPage = link.href.startsWith("/");

                  if (isInternalPage) {
                    return (
                      <Button
                        key={link.label}
                        component={NavLink}
                        to={link.href}
                        sx={{
                          textTransform: "none",
                          fontSize: "0.875rem",
                          px: 2,
                          py: 1,
                          borderRadius: "6px",
                          transition: "all 0.2s ease",
                          color: COLORS.LINK_TEXT_COLOR,
                          fontWeight: 500,
                          "&.active": {
                            color: COLORS.GREEN_SUB_TEXT,
                            fontWeight: 700,
                          },
                          "&:hover": {
                            color: COLORS.GREEN_SUB_TEXT,
                            background: "rgba(255,255,255,0.03)",
                          },
                        }}
                      >
                        {link.label}
                      </Button>
                    );
                  }

                  return (
                    <Button
                      key={link.label}
                      onClick={() => handleAnchor(link.href)}
                      sx={{
                        color: COLORS.LINK_TEXT_COLOR,
                        fontWeight: 500,
                        textTransform: "none",
                        fontSize: "0.875rem",
                        px: 2,
                        py: 1,
                        borderRadius: "6px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          color: COLORS.GREEN_SUB_TEXT,
                          background: "rgba(255,255,255,0.03)",
                        },
                      }}
                    >
                      {link.label}
                    </Button>
                  );
                })}
              </Box>
            ) : (
              <Box />
            )}


            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                justifySelf: "end",
              }}
            >
              {accessToken ? (
                <>
                  <IconButton
                    onClick={handleProfileClick}
                    size="small"
                    sx={{
                      color: COLORS.LINK_TEXT_COLOR,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      p: 1,
                      "&:hover": {
                        background: "rgba(0,200,150,0.08)",
                        color: "#00C896",
                      },
                    }}
                  >
                    <User size={19} />
                  </IconButton>

                  <MuiMenu
                    anchorEl={profileAnchorEl}
                    open={profileMenuOpen}
                    onClose={handleProfileMenuClose}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                    slotProps={{
                      paper: {
                        sx: {
                          mt: 1,
                          minWidth: 200,
                          bgcolor: COLORS.HEADER_FOOTER_BG_COLOR,
                          border: "1px solid rgba(255,255,255,0.08)",
                          "& .MuiMenuItem-root": {
                            color: `${COLORS.MAIN_WHITE_TEXT || "#ffffff"} !important`,
                          },
                          "& .logout-item, & .logout-item svg": {
                            color: "#EF4444 !important",
                          },
                        },
                      },
                    }}
                  >
                    <MenuItem onClick={() => handleProfileNav("/profile")}>
                      <Info size={16} style={{ marginRight: 10 }} />
                      Your Profile
                    </MenuItem>
                    <MenuItem onClick={() => handleProfileNav("/change-email")}>
                      <Mail size={16} style={{ marginRight: 10 }} />
                      Change email
                    </MenuItem>
                    <MenuItem
                      onClick={() => handleProfileNav("/change-password")}
                    >
                      <Lock size={16} style={{ marginRight: 10 }} />
                      Change password
                    </MenuItem>
                    <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
                    <MenuItem className="logout-item" onClick={handleLogout}>
                      <LogOut size={16} style={{ marginRight: 10 }} />
                      Logout
                    </MenuItem>
                  </MuiMenu>
                </>
              ) : (
                <PrimaryButton onClick={() => navigate("/login")} sx={{ whiteSpace: "nowrap" }}>
                  Start free
                </PrimaryButton>
              )}

              {isMobile && (
                <IconButton
                  onClick={() => setDrawerOpen(true)}
                  size="small"
                  sx={{
                    color: COLORS.LINK_TEXT_COLOR,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    p: 1,
                  }}
                >
                  <Menu size={20} />
                </IconButton>
              )}
            </Box>
          </Box>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: 280,
            bgcolor: COLORS.HEADER_FOOTER_BG_COLOR,
            background: COLORS.HEADER_FOOTER_BG_COLOR,
            borderLeft: "1px solid rgba(59, 130, 246, 0.12) !important",
            pt: 3,
            px: 2,
            "& .MuiListItemText-primary": {
              color: `${COLORS.MAIN_WHITE_TEXT || "#ffffff"} !important`,
            },
            "& .logout-item .MuiListItemText-primary": {
              color: "#EF4444 !important",
            },
            "& .logout-item svg": {
              color: "#EF4444 !important",
            },
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
          <IconButton
            onClick={() => setDrawerOpen(false)}
            sx={{
              color: COLORS.LINK_TEXT_COLOR,
              background: COLORS.HEADER_FOOTER_BG_COLOR,
              p: 1,
              "&:hover": {
                color: COLORS.GREEN_SUB_TEXT,
                background: "rgba(0, 200, 150, 0.08)",
              },
            }}
          >
            <X size={18} />
          </IconButton>
        </Box>

        <List disablePadding>
          {NAV_LINKS.map((link) => {
            const isInternalPage = link.href.startsWith("/");
            return (
              <ListItem key={link.label} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={isInternalPage ? NavLink : "div"}
                  to={isInternalPage ? link.href : undefined}
                  onClick={() => !isInternalPage && handleAnchor(link.href)}
                  style={
                    isInternalPage
                      ? ({ isActive }) => ({
                          color: isActive ? "#00C896" : "#94A3B8",
                          background: isActive
                            ? "rgba(0, 200, 150, 0.05)"
                            : "transparent",
                        })
                      : undefined
                  }
                  sx={{
                    borderRadius: "8px",
                    color: isInternalPage ? undefined : COLORS.LINK_TEXT_COLOR,
                    "&:hover": {
                      background: "rgba(59, 130, 246, 0.05)",
                      "& .MuiListItemText-primary": { color: "#F8FAFC" },
                    },
                  }}
                >
                  <ListItemText
                    primary={link.label}
                    primaryTypographyProps={{
                      fontSize: "1rem",
                      fontWeight: 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}

          <Box
            sx={{
              my: 2,
              mx: 2,
              borderTop: "1px solid rgba(59, 130, 246, 0.1)",
            }}
          />

          {accessToken && (
            <>
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate("/profile");
                  }}
                >
                  <Info
                    size={16}
                    style={{
                      marginRight: 10,
                      color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
                    }}
                  />
                  <ListItemText primary="Your information" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate("/profile/change-email");
                  }}
                >
                  <Mail
                    size={16}
                    style={{
                      marginRight: 10,
                      color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
                    }}
                  />
                  <ListItemText primary="Change email" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate("/profile/change-password");
                  }}
                >
                  <Lock
                    size={16}
                    style={{
                      marginRight: 10,
                      color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
                    }}
                  />
                  <ListItemText primary="Change password" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  className="logout-item"
                  onClick={() => {
                    setDrawerOpen(false);
                    handleLogout();
                  }}
                >
                  <LogOut size={16} style={{ marginRight: 10 }} />
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </ListItem>
            </>
          )}
        </List>
      </Drawer>
    </>
  );
}
