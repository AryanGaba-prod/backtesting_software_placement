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
  useScrollTrigger,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Menu, X, TrendingUp } from "lucide-react";
import { COLORS } from "../../constant";
import { PrimaryButton } from "../ui/Button";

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

  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 20 });

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y < lastY || y < 60);
      setLastY(y);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastY]);

  const handleAnchor = (href) => {
    setDrawerOpen(false);

    if (href.startsWith("/")) {
      navigate(href);
    } else if (href.startsWith("#")) {
      if (location.pathname === "/") {
        // Already on Home page -> Smooth scroll directly there
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        // On another page -> Navigate home with the hash appended
        navigate(`/${href}`);
      }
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
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: scrolled ? 1.2 : 2,
              transition: "padding 0.3s ease",
            }}
          >
            {/* ── Logo ── */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                textDecoration: "none",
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

            {/* ── Desktop Nav ── */}
            {!isMobile && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {NAV_LINKS.map((link) => {
                  const isInternalPage = link.href.startsWith("/");

                  if (isInternalPage) {
                    return (
                      <Button
                        key={link.label}
                        component={NavLink}
                        to={link.href}
                        style={({ isActive }) => ({
                          color: isActive ? "#00C896" : COLORS.LINK_TEXT_COLOR,
                          fontWeight: isActive ? 700 : 500,
                        })}
                        sx={{
                          textTransform: "none",
                          fontSize: "0.875rem",
                          px: 2,
                          py: 1,
                          borderRadius: "6px",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            color: "#F8FAFC",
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
                          color: "#F8FAFC",
                          background: "rgba(255,255,255,0.03)",
                        },
                      }}
                    >
                      {link.label}
                    </Button>
                  );
                })}
              </Box>
            )}

            {/* ── CTA buttons ── */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              {!isMobile && (
                <Button
                  onClick={() => navigate("/login")}
                  sx={{
                    color: COLORS.LINK_TEXT_COLOR,
                    fontWeight: 600,
                    textTransform: "none",
                    fontSize: "0.875rem",
                    transition: "color 0.2s ease",
                    "&:hover": { color: "#F8FAFC" },
                  }}
                >
                  Log in
                </Button>
              )}
              <PrimaryButton onClick={() => navigate("/signup")}>
                Start free
              </PrimaryButton>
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

      {/* ── Mobile Drawer ── */}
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
                color: "#00C896",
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

          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                setDrawerOpen(false);
                navigate("/login");
              }}
              sx={{
                color: COLORS.LINK_TEXT_COLOR,
                borderRadius: "8px",
                "&:hover": {
                  background: "rgba(0, 200, 150, 0.06)",
                },
              }}
            >
              <ListItemText
                primary="Log in"
                primaryTypographyProps={{
                  fontSize: "1rem",
                  fontWeight: 600,
                  color: "#FFFFFF",
                }}
              />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>
    </>
  );
}
