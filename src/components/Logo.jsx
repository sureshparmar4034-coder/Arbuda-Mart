import React from 'react';

export default function Logo({ showTagline = true, size = 'md' }) {
  const iconSize = size === 'sm' ? 36 : size === 'lg' ? 56 : 44;
  const titleSize = size === 'sm' ? '1.25rem' : size === 'lg' ? '2rem' : '1.5rem';
  const taglineSize = size === 'sm' ? '0.55rem' : size === 'lg' ? '0.75rem' : '0.625rem';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        textDecoration: 'none',
        userSelect: 'none',
      }}
    >
      {/* Rounded Square Icon */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Deep Maroon Squircle Background */}
        <rect width="100" height="100" rx="26" fill="#741b27" />

        {/* Basket Handle */}
        <path
          d="M36 46 C36 33, 64 33, 64 46"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Soft Blush-Pink Leaf */}
        <path
          d="M50 37 C50 26, 61 23, 66 24 C65 32, 58 38, 50 37 Z"
          fill="#f4b6b8"
        />

        {/* White Basket Body */}
        <path
          d="M27 46 H73 L68 70 C67.4 72.5, 65.2 74, 62.6 74 H37.4 C34.8 74, 32.6 72.5, 32 70 Z"
          fill="#FFFFFF"
        />

        {/* Three Vertical Cutouts */}
        <rect x="40" y="53" width="4.5" height="14" rx="2.25" fill="#741b27" />
        <rect x="47.75" y="53" width="4.5" height="14" rx="2.25" fill="#741b27" />
        <rect x="55.5" y="53" width="4.5" height="14" rx="2.25" fill="#741b27" />
      </svg>

      {/* Brand Name & Tagline */}
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            color: '#741b27',
            fontWeight: 800,
            fontSize: titleSize,
            letterSpacing: '-0.02em',
            fontFamily: "'Poppins', 'Nunito', 'Inter', system-ui, sans-serif",
          }}
        >
          Arbuda Mart
        </span>
        {showTagline && (
          <span
            style={{
              color: '#741b27',
              fontWeight: 600,
              fontSize: taglineSize,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              marginTop: '3px',
              fontFamily: "'Poppins', 'Inter', system-ui, sans-serif",
            }}
          >
            GROCERY SHOPPING MART
          </span>
        )}
      </div>
    </div>
  );
}
