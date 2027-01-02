"use client";

/**
 * Custom 3D Clay Illustrations (Pure SVG dengan pencahayaan 3D Claymorphism lembut, tanpa WebGL berat)
 * 1. ClayRobotMascot — Maskot 3D Robot AI Copilot seperti di referensi Mobile & Desktop
 * 2. ClayBowlLogo — Ikon Mangkuk Mi Kuliner + Koin Emas 3D untuk brand LabaUMKM
 * 3. ClayOwnerAvatar — Avatar 3D Pemilik Warung (Bu Berkah) untuk footer sidebar
 * 4. ClayWalletIcon — Dompet 3D hangat untuk kartu Saldo Kas Mobile
 */

export function ClayRobotMascot({ className = "h-16 w-16" }) {
  return (
    <svg
      viewBox="0 0 120 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="roosterHead" cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
        <linearGradient id="roosterComb" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id="roosterBeak" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="60%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="roosterHeadset" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>

      {/* Jengger Merah 3D di Atas Kepala */}
      <path
        d="M44 26C41 15 48 9 55 14C59 7 69 7 72 15C79 12 86 18 82 28C79 33 72 35 62 35C52 35 46 32 44 26Z"
        fill="url(#roosterComb)"
      />
      <ellipse cx="56" cy="17" rx="4.5" ry="2" transform="rotate(-18 56 17)" fill="#FFFFFF" opacity="0.32" />

      {/* Headset AI Biru di Samping Kiri & Kanan */}
      <rect x="10" y="45" width="12" height="26" rx="6" fill="#1E293B" />
      <ellipse cx="12.5" cy="58" rx="3" ry="9" fill="url(#roosterHeadset)" />
      <rect x="98" y="45" width="12" height="26" rx="6" fill="#1E293B" />
      <ellipse cx="107.5" cy="58" rx="3" ry="9" fill="url(#roosterHeadset)" />

      {/* Kepala Ayam Putih 3D */}
      <ellipse cx="60" cy="60" rx="40" ry="36" fill="url(#roosterHead)" />
      <ellipse cx="44" cy="36" rx="14" ry="5" transform="rotate(-14 44 36)" fill="#FFFFFF" opacity="0.7" />

      {/* Pipi Kemerahan Lembut */}
      <ellipse cx="34" cy="67" rx="6.5" ry="3.5" fill="#FDA4AF" opacity="0.5" />
      <ellipse cx="86" cy="67" rx="6.5" ry="3.5" fill="#FDA4AF" opacity="0.5" />

      {/* Mata Ekspresif + Kilau */}
      <circle cx="43" cy="55" r="5.5" fill="#0F172A" />
      <circle cx="41.2" cy="53" r="1.9" fill="#FFFFFF" />
      <circle cx="77" cy="55" r="5.5" fill="#0F172A" />
      <circle cx="75.2" cy="53" r="1.9" fill="#FFFFFF" />

      {/* Pial (Wattle) Merah di Bawah Paruh */}
      <ellipse cx="55.5" cy="83" rx="5" ry="7" fill="url(#roosterComb)" />
      <ellipse cx="64.5" cy="83" rx="5" ry="7" fill="url(#roosterComb)" />

      {/* Paruh Emas 3D */}
      <path
        d="M50 66C50 61 54.5 59 60 59C65.5 59 70 61 70 66C70 71.5 64 78 60 78C56 78 50 71.5 50 66Z"
        fill="url(#roosterBeak)"
      />
      <path d="M54 64C57 62.5 63 62.5 66 64" stroke="#FEF9C3" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function ClayBowlLogo({ className = "h-11 w-11" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoTileBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="bowlBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCE2F7" />
        </linearGradient>
        <linearGradient id="goldCoin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE07D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Tile Squircle Lavender-Indigo */}
      <rect width="64" height="64" rx="18" fill="url(#logoTileBg)" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2"
      />

      {/* Sumpit */}
      <path
        d="M28 16L48 11"
        stroke="#FCD34D"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M28 20L49 17"
        stroke="#F59E0B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Isi Mi & Telur */}
      <ellipse cx="30" cy="30" rx="16" ry="6.5" fill="#FBBF24" />
      <ellipse cx="25" cy="29.5" rx="5.5" ry="3.5" fill="#FFFFFF" />
      <circle cx="25" cy="29.5" r="2" fill="#F97316" />
      <circle cx="36" cy="29" r="3" fill="#22C55E" />

      {/* Mangkuk Putih 3D */}
      <path
        d="M13 30C13 40.5 20.2 47 30 47C39.8 47 47 40.5 47 30H13Z"
        fill="url(#bowlBody)"
      />
      <path
        d="M17 35H43"
        stroke="#2563EB"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <rect x="23" y="46" width="14" height="3.5" rx="1.75" fill="#CBD5F0" />

      {/* Tumpukan Koin Emas di Kanan Bawah */}
      <ellipse cx="47" cy="49" rx="7.5" ry="3.5" fill="#D97706" />
      <ellipse cx="47" cy="46.5" rx="7.5" ry="3.5" fill="url(#goldCoin)" />
      <ellipse cx="47" cy="43.5" rx="7.5" ry="3.5" fill="#F59E0B" />
      <ellipse cx="47" cy="41.5" rx="7.5" ry="3.5" fill="url(#goldCoin)" />
    </svg>
  );
}

export function ClayOwnerAvatar({ className = "h-10 w-10" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="23" fill="#FFE8D6" stroke="#FFFFFF" strokeWidth="2" />
      {/* Topi Koki Kecil */}
      <ellipse cx="24" cy="12" rx="9" ry="5" fill="#FFFFFF" />
      <rect x="17" y="13" width="14" height="4" rx="2" fill="#F1F5F9" />
      {/* Hijab / Rambut Hangat */}
      <path
        d="M13 26C13 18 17.5 14 24 14C30.5 14 35 18 35 26V36H13V26Z"
        fill="#3B82F6"
      />
      {/* Wajah */}
      <circle cx="24" cy="25.5" r="7.5" fill="#FDBA8C" />
      <circle cx="21.3" cy="24.8" r="1.1" fill="#1E2438" />
      <circle cx="26.7" cy="24.8" r="1.1" fill="#1E2438" />
      <path
        d="M21.5 28.2C22.6 29.5 25.4 29.5 26.5 28.2"
        stroke="#9A3412"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Baju Apron */}
      <path d="M14 42C15.5 35.5 19 33.5 24 33.5C29 33.5 32.5 35.5 34 42" fill="#22C55E" />
    </svg>
  );
}

export function ClayWalletIcon({ className = "h-12 w-12" }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="walletTile" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6E4FF" />
          <stop offset="100%" stopColor="#CBC6FF" />
        </linearGradient>
        <linearGradient id="walletLeather" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D99B66" />
          <stop offset="100%" stopColor="#A96836" />
        </linearGradient>
      </defs>
      <rect width="56" height="56" rx="16" fill="url(#walletTile)" />
      {/* Lembar Uang Hijau Menyembul */}
      <rect x="16" y="13" width="24" height="12" rx="3" fill="#22C55E" />
      <rect x="19" y="15" width="18" height="6" rx="2" fill="#86EFAC" opacity="0.65" />
      {/* Badan Dompet Cokelat Clay */}
      <rect x="12" y="20" width="32" height="23" rx="6" fill="url(#walletLeather)" />
      <rect x="32" y="27" width="13" height="9" rx="4.5" fill="#8C5024" />
      <circle cx="36.5" cy="31.5" r="2" fill="#FDE68A" />
    </svg>
  );
}
