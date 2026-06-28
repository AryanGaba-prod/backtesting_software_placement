import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Divider,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import { TrendingUp } from 'lucide-react';
import { COLORS } from '../../constant';

const FOOTER_LINKS = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Changelog', href: '#' },
  ],
  Developers: [
    { label: 'Documentation', href: '#' },
    { label: 'API Reference', href: '#' },
    { label: 'Python SDK', href: '#' },
    { label: 'GitHub', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  Legal: [
    { label: 'Privacy policy', href: '#' },
    { label: 'Terms of service', href: '#' },
    { label: 'Cookie policy', href: '#' },
  ],
};

// const SOCIAL = [
//   { icon: <Github size={17} />, href: '#', label: 'GitHub' },
//   { icon: <Twitter size={17} />, href: '#', label: 'Twitter' },
//   { icon: <Linkedin size={17} />, href: '#', label: 'LinkedIn' },
// ];

const SOCIAL = [
  {
    label: 'GitHub',
    href: 'https://github.com/AryanGaba-prod',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/aryan-gaba/',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
];

export default function Footer() {
return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        // Updated top border to use a soft, deep-blue wireframe accent color
        borderTop: '1px solid rgba(59, 130, 246, 0.1)', 
        pt: 8,
        pb: 4,
        // mt: 12,
        overflow: 'hidden',
        background : COLORS.HEADER_FOOTER_BG_COLOR,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '70%',
          height: '1px',
          opacity: 0.35, // Softened for an ultra-premium look
        },
      }}
    >
      {/* Deep bluish-black ambient glow layer */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '40%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 700,
          height: 350,
          borderRadius: '50%',
          // Adapted ambient background ratio to mesh with pitch black `#020408`
          background: 'radial-gradient(ellipse, rgba(59, 130, 246, 0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="xl">
        {/* ── Top section: logo + links ── */}
        <Grid container spacing={4}>
          {/* Brand col */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                mb: 2,
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '8px',
                  background: COLORS.BUTTON_COLOR,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Changed color token so the icon pops off the bright badge wrapper */}
                <TrendingUp size={16} color="#020408" strokeWidth={2.5} />
              </Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '1rem',
                  letterSpacing: '-0.02em',
                  background: COLORS.LOGO_TEXT_COLOR,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                QuantBack
              </Typography>
            </Box>

            <Typography
              variant="body2"
              sx={{ color: COLORS.LINK_TEXT_COLOR, maxWidth: 280, lineHeight: 1.7, mb: 3 }} // High contrast slate prose
            >
              Test your trading strategies against decades of market data.
              No guesswork — just signal.
            </Typography>

            {/* Social icons */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              {SOCIAL.map((s) => (
                <IconButton
                  key={s.label}
                  component="a"
                  href={s.href}
                  aria-label={s.label}
                  target="_blank"
                  size="small"
                  sx={{
                    color: COLORS.LINK_TEXT_COLOR,
                    border: '1px solid rgba(59, 130, 246, 0.15)', // Blue-tinted border shell
                    borderRadius: '8px',
                    width: 34,
                    height: 34,
                    background: 'rgba(59, 130, 246, 0.01)',
                    '&:hover': {
                      color: '#00C896',
                      borderColor: '#00C896',
                      background: 'rgba(0,200,150,0.06)',
                    },
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {s.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <Grid key={group} size={{ xs: 6, sm: 3, md: 2 }}>
              <Typography
                variant="overline"
                sx={{
                  color: COLORS.LINK_TEXT_COLOR, // Soft grey header groups
                  display: 'block',
                  mb: 2,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  fontWeight : '600'
                }}
              >
                {group}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                {links.map((link) => (
                  <Box
                    key={link.label}
                    component="a"
                    href={link.href}
                    sx={{
                      color: COLORS.LINK_TEXT_COLOR,
                      textDecoration: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 400,
                      transition: 'color 0.2s ease',
                      '&:hover': { color: '#F8FAFC' }, // Pure near-white link hover highlight
                    }}
                  >
                    {link.label}
                  </Box>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* ── Bottom bar ── */}
        <Divider sx={{ my: 5, borderColor: 'rgba(59, 130, 246, 0.08)' }} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
          }}
        >
          <Typography variant="caption" sx={{ color: COLORS.LINK_TEXT_COLOR, letterSpacing: '0.02em' }}>
            © {new Date().getFullYear()} QuantBack, Inc. All rights reserved.
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.LINK_TEXT_COLOR}}>
            Not financial advice. Past performance does not guarantee future results.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}