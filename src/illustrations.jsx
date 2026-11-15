export function BagArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 220 210" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bagFront" x1="90" y1="60" x2="150" y2="190" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFEF9" />
          <stop offset=".55" stopColor="#FFF2F2" />
          <stop offset="1" stopColor="#FFE0EA" />
        </linearGradient>
        <linearGradient id="bagSideG" x1="152" y1="58" x2="182" y2="185" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD9E9" />
          <stop offset="1" stopColor="#FFBADA" />
        </linearGradient>
        <linearGradient id="handleG" x1="92" y1="20" x2="150" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D2BBFC" />
          <stop offset="1" stopColor="#A57DE8" />
        </linearGradient>
        <linearGradient id="bagHeart" x1="104" y1="100" x2="146" y2="145" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFC8E3" />
          <stop offset="1" stopColor="#FF80C1" />
        </linearGradient>
        <linearGradient id="rayG" x1="52" y1="24" x2="78" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFEBAA" />
          <stop offset="1" stopColor="#F7BF58" />
        </linearGradient>
      </defs>

      <ellipse cx="62" cy="52" rx="46" ry="31" fill="#FFFFFF" />
      <ellipse cx="24" cy="66" rx="26" ry="19" fill="#FFFFFF" />
      <ellipse cx="94" cy="38" rx="28" ry="22" fill="#FFFFFF" />
      <ellipse cx="64" cy="72" rx="42" ry="15" fill="#FFFFFF" />

      <g stroke="url(#rayG)" strokeWidth="9" strokeLinecap="round">
        <path d="M50 54 58 36" />
        <path d="M68 46 77 23" />
        <path d="M86 44 96 28" />
      </g>

      <path
        d="M104 62c-3-26 12-44 31-42 15 1.6 24 16 21 39"
        stroke="#B08FE9"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M93 63c-2-28 14-47 34-45 18 2 28 19 24 44"
        stroke="url(#handleG)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M150 56 176 66c3 1 5 3.6 5 6.8l3 96c.2 8-4.8 13.5-12.6 15.2l-8.4 1.8-1-19.8Z"
        fill="url(#bagSideG)"
        stroke="#A97CDF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M78 66 150 58c2.6-.3 5.2 1.8 5.4 4.4l6.4 116c.4 7.6-4.4 13.4-12 14.2l-53.2 5.4c-7.4.8-13.6-4.2-14.2-11.6L75.2 71.6c-.2-2.8.9-5.2 2.8-5.6Z"
        fill="url(#bagFront)"
        stroke="#A97CDF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M81 72c21-2.7 45-4.4 68-5.4"
        stroke="#F6DBE6"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      <path
        d="M122 143c-.5 0-1-.16-1.4-.48C112.6 136 100 126.6 100 113.5c0-7.2 5.2-12.4 11.8-12.4 3.6 0 6.9 1.5 8.9 4.1 2-2.6 5.3-4.1 8.9-4.1 6.6 0 11.8 5.2 11.8 12.4 0 13.1-12.6 22.5-19.8 29-.4.32-.9.48-1.4.48Z"
        fill="url(#bagHeart)"
        stroke="#F58CC6"
        strokeWidth="2.4"
      />

      <path d="M84 96c.4 3 2.6 5 5.6 5.6-3 .5-5.2 2.5-5.6 5.5-.4-3-2.5-5-5.5-5.5 3-.6 5.1-2.6 5.5-5.6Z" fill="#FFFFFF" />
      <path d="M168 130c.3 2.4 2 4 4.4 4.4-2.4.4-4.1 2-4.4 4.4-.3-2.4-2-4-4.4-4.4 2.4-.4 4.1-2 4.4-4.4Z" fill="#FFFFFF" />
      <path d="M190 34c.5 4.2 3.4 7 7.5 7.5-4.1.5-7 3.3-7.5 7.5-.4-4.2-3.3-7-7.4-7.5 4.1-.5 7-3.3 7.4-7.5Z" fill="#E7CDFC" stroke="#B78DF0" strokeWidth="1.6" strokeLinejoin="round" />

      <ellipse cx="173" cy="203" rx="54" ry="24" fill="#FFE9F7" />
      <ellipse cx="125" cy="208" rx="44" ry="20" fill="#FFF6FE" />
    </svg>
  );
}

export function GiftArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 170 150" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="lidTopG" x1="50" y1="28" x2="120" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EDE6FD" />
          <stop offset="1" stopColor="#D9C9F8" />
        </linearGradient>
        <linearGradient id="boxLeftG" x1="34" y1="80" x2="88" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D6C6F7" />
          <stop offset="1" stopColor="#BFAAF0" />
        </linearGradient>
        <linearGradient id="boxRightG" x1="92" y1="80" x2="140" y2="135" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B9A2EC" />
          <stop offset="1" stopColor="#A98BE4" />
        </linearGradient>
        <linearGradient id="ribbonG" x1="60" y1="30" x2="110" y2="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFC0E4" />
          <stop offset="1" stopColor="#FF9BD1" />
        </linearGradient>
      </defs>

      <path
        d="M84 90 136 69c3.4-1.3 7 .8 7 4.4l.1 45c0 3.4-2 6.4-5.2 7.7L90 143c-3.9 1.5-8.2-1.4-8.2-5.6L84 90Z"
        fill="url(#boxRightG)"
        stroke="#A276DC"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 70 84 90v47.4c0 4.2-4.4 7-8.3 5.5L37 125.2c-3.3-1.3-5.3-4.4-5.3-7.8L34 70Z"
        fill="url(#boxLeftG)"
        stroke="#A276DC"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      <path
        d="M29 54 82 74l1 21.5c0 4-4 6.8-7.8 5.4l-43-16.2c-3.5-1.3-5.6-4.7-5.6-8.4L29 54Z"
        fill="#D5C4F6"
        stroke="#A276DC"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M141 54 88 74l1 21.5c0 4 4 6.8 7.8 5.4l43-16.2c3.5-1.3 5.6-4.7 5.6-8.4L141 54Z"
        fill="#C3ADF0"
        stroke="#A276DC"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M28 52c.5-3 2.2-4.4 5-4.9l47-9.4c2.7-.5 5.4-.3 8 .6l46 16.4c2.7 1 4.2 2.6 4.6 4.9.4 2.4-1 4.4-3.6 5.3l-47 17.4c-2.7 1-5.7 1.1-8.4.3L32 66.6c-3.5-1.1-4.6-3.2-4-9.3Z"
        fill="url(#lidTopG)"
        stroke="#A276DC"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M38 58.5 84 75l48-18" stroke="#FFFFFF" strokeOpacity=".75" strokeWidth="2.4" strokeLinecap="round" />

      <path d="M70 37 82 33l24 36.5-13 4.5L70 37Z" fill="url(#ribbonG)" stroke="#F18BC1" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M64 67 78 72l1 53.5-13-4.8L64 67Z" fill="url(#ribbonG)" stroke="#F18BC1" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M92 75 106 70l1 44-13 4.8L92 75Z" fill="url(#ribbonG)" stroke="#F18BC1" strokeWidth="1.6" strokeLinejoin="round" />

      <path
        d="M78 36c-9-3-19-8-20-16.5C57 11 65 7.6 72 12c5 3 8 11 8.6 19.7"
        fill="#FFC2E4"
        stroke="#E878B4"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M92 36c9-3 19-8 20-16.5 1-8.5-7-11.9-14-7.5-5 3-8 11-8.6 19.7"
        fill="#FFB3DB"
        stroke="#E878B4"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="85" cy="37" r="7.6" fill="#FF9ECF" stroke="#E878B4" strokeWidth="2" />
    </svg>
  );
}

export function CalendarArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 190 160" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="calBodyG" x1="30" y1="30" x2="130" y2="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFDFF" />
          <stop offset="1" stopColor="#F1E6FD" />
        </linearGradient>
        <linearGradient id="calHeadG" x1="20" y1="28" x2="140" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFC5E4" />
          <stop offset="1" stopColor="#FF9FD3" />
        </linearGradient>
        <linearGradient id="clockRimG" x1="94" y1="70" x2="160" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E4D2FB" />
          <stop offset="1" stopColor="#B79BF0" />
        </linearGradient>
      </defs>

      <rect x="18" y="26" width="118" height="104" rx="17" fill="url(#calBodyG)" stroke="#A276DC" strokeWidth="2.4" />
      <path
        d="M18 42.5C18 33.4 25.4 26 34.5 26h85c9.1 0 16.5 7.4 16.5 16.5V56H18V42.5Z"
        fill="url(#calHeadG)"
        stroke="#A276DC"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="39" y="13" width="10" height="25" rx="5" fill="#FFF7FE" stroke="#B78DF0" strokeWidth="2.2" />
      <rect x="72" y="13" width="10" height="25" rx="5" fill="#FFF7FE" stroke="#B78DF0" strokeWidth="2.2" />
      <rect x="105" y="13" width="10" height="25" rx="5" fill="#FFF7FE" stroke="#B78DF0" strokeWidth="2.2" />

      <g stroke="#C4A7EE" strokeWidth="2.2" fill="#FBF5FF">
        <rect x="36" y="70" width="17" height="15" rx="4" />
        <rect x="66" y="70" width="17" height="15" rx="4" />
        <rect x="96" y="70" width="17" height="15" rx="4" />
        <rect x="36" y="98" width="17" height="15" rx="4" />
        <rect x="66" y="98" width="17" height="15" rx="4" />
      </g>

      <circle cx="127" cy="102" r="37" fill="url(#clockRimG)" stroke="#A276DC" strokeWidth="2.4" />
      <circle cx="127" cy="102" r="28.5" fill="#FFFCFE" stroke="#DCC8F8" strokeWidth="2.2" />
      <g stroke="#B79BF0" strokeWidth="2" strokeLinecap="round">
        <path d="M127 76v4" />
        <path d="M127 124v4" />
        <path d="M101 102h4" />
        <path d="M149 102h4" />
      </g>
      <path d="M127 102V86M127 102h13" stroke="#8D5DD1" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="127" cy="102" r="3.4" fill="#8D5DD1" />

      <path d="M24 70c.4 3.2 2.7 5.4 6 5.9-3.3.5-5.6 2.7-6 5.9-.4-3.2-2.7-5.4-6-5.9 3.3-.5 5.6-2.7 6-5.9Z" fill="#FFFFFF" />
      <path d="M164 82c.5 3.6 3 6 6.6 6.6-3.6.5-6.1 3-6.6 6.6-.5-3.6-3-6.1-6.6-6.6 3.6-.6 6.1-3 6.6-6.6Z" fill="#FFE9A6" />
      <path d="M40 118c.4 2.7 2.3 4.6 5 5-2.7.4-4.6 2.3-5 5-.4-2.7-2.3-4.6-5-5 2.7-.4 4.6-2.3 5-5Z" fill="#FFE9A6" />
    </svg>
  );
}

export function ShopArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 70 55" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="awnPink" x1="4" y1="4" x2="66" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB6DE" />
          <stop offset="1" stopColor="#FF8DC8" />
        </linearGradient>
      </defs>
      <path
        d="M6.5 17 9.5 6.8C10.2 4.8 11.8 3.6 14 3.6h42c2.2 0 3.8 1.2 4.5 3.2L63.5 17h-57Z"
        fill="url(#awnPink)"
        stroke="#9C6FD7"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M12 4.5h5.5L15 16h-5.6l2.6-11.5ZM30 4.5h6L33.5 16h-6.2L30 4.5ZM48.5 4.5h5.6L56.5 16H51l-2.5-11.5Z" fill="#FFF3FC" />
      <path
        d="M6.5 17h57v1.6c0 4.2-3.3 7.6-7.4 7.6-3 0-5.6-1.8-6.8-4.3-1.2 2.5-3.8 4.3-6.8 4.3-1.8 0-3.4-.6-4.7-1.7-1.3 1.1-2.9 1.7-4.7 1.7-3 0-5.6-1.8-6.8-4.3-1.2 2.5-3.8 4.3-6.8 4.3-4.1 0-7.4-3.4-7.4-7.6V17Z"
        fill="#FFB9E0"
        stroke="#9C6FD7"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 26v20c0 2.2 1.8 4 4 4h39c2.2 0 4-1.8 4-4V26"
        fill="#FFF9FE"
        stroke="#9C6FD7"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="30" y="36" width="11" height="14" rx="3" fill="#E4CEFB" stroke="#9C6FD7" strokeWidth="2" />
      <rect x="18" y="31.5" width="7" height="7" rx="2" fill="#FDF4FF" stroke="#B08FE8" strokeWidth="1.8" />
      <rect x="45" y="31.5" width="7" height="7" rx="2" fill="#FDF4FF" stroke="#B08FE8" strokeWidth="1.8" />
    </svg>
  );
}


/* Individually layered clouds: every cloud can be positioned and scaled independently. */
export function Cloudscape() {
  return (
    <div className="cloudscape" aria-hidden="true">
      <svg className="cloud-shape cloud-upper-left" viewBox="0 0 260 145">
        <path d="M-12 112h68c-8-31 12-57 40-57 11-35 62-40 83-9 30-5 57 18 60 47 20 6 30 21 28 39H-12Z" fill="#f0dcff" stroke="#fffaff" strokeWidth="6" />
        <path d="M25 112c-2-21 13-37 34-37 10-23 39-29 58-15 13-18 43-18 56 1 23-4 42 10 45 31" fill="none" stroke="#d8b9f5" strokeWidth="2.5" opacity=".8" />
      </svg>
      <svg className="cloud-shape cloud-upper-right" viewBox="0 0 230 125">
        <path d="M-8 92h70c-4-22 10-42 31-44 8-29 47-38 68-15 24-4 44 12 47 35 19 3 28 15 27 29H-8Z" fill="#f8eaff" stroke="#fffaff" strokeWidth="6" />
      </svg>
      <svg className="cloud-shape cloud-bottom-left" viewBox="0 0 300 160">
        <path d="M-10 114h68c-4-35 20-60 48-58 8-39 58-54 86-27 34-7 66 17 67 51 24 1 42 18 42 38v42H-10Z" fill="#e8d0ff" stroke="#fffaff" strokeWidth="7" />
        <path d="M-8 133h72c8-29 46-39 68-16 18-24 57-26 77-2 28-7 56 8 66 29" fill="none" stroke="#d2aef2" strokeWidth="3" opacity=".75" />
      </svg>
      <svg className="cloud-shape cloud-bottom-mid-left" viewBox="0 0 250 140">
        <path d="M-10 102h48c-4-27 15-48 38-48 11-34 54-42 78-16 31-5 57 18 56 47 21 3 34 18 35 34v24H-10Z" fill="#f9e8ff" stroke="#fffaff" strokeWidth="7" />
      </svg>
      <svg className="cloud-shape cloud-bottom-mid-right" viewBox="0 0 280 155">
        <path d="M-10 116h56c-4-30 17-54 45-53 10-36 58-48 83-19 32-6 61 18 60 49 26 3 44 22 43 43v24H-10Z" fill="#ead8ff" stroke="#fffaff" strokeWidth="7" />
        <path d="M22 116c5-22 26-31 45-26 13-26 44-31 64-12 24-18 55-13 69 11" fill="none" stroke="#d7b9f3" strokeWidth="2.5" opacity=".85" />
      </svg>
      <svg className="cloud-shape cloud-bottom-right" viewBox="0 0 300 160">
        <path d="M-12 119h58c-3-31 19-55 48-54 11-38 62-49 88-18 33-7 65 17 65 50 25 5 48 22 48 43v20H-12Z" fill="#fff4dc" stroke="#fffaff" strokeWidth="7" />
        <path d="M36 120c7-21 28-29 47-22 12-27 48-33 67-10" fill="none" stroke="#f7dba8" strokeWidth="2.5" opacity=".85" />
      </svg>
      <span className="sky-spark sky-spark-one">✦</span>
      <span className="sky-spark sky-spark-two">✧</span>
      <span className="sky-spark sky-spark-three">✧</span>
      <span className="sky-spark sky-spark-four">✦</span>
      <span className="sky-spark sky-spark-five">✧</span>
    </div>
  );
}

export function BannerArt({ kind = 'bag' }) {
  return (
    <div className={`banner-illustration banner-illustration-${kind}`} aria-hidden="true">
      {kind === 'gift' ? <GiftArt /> : kind === 'calendar' ? <CalendarArt /> : <BagArt />}
    </div>
  );
}

export function ProductArt({ type = 'bunny' }) {
  if (type === 'gift') {
    return <GiftArt className="product-art-svg" />;
  }

  if (type === 'star' || type === 'heart' || type === 'moon') {
    return (
      <svg className="product-art-svg" viewBox="0 0 160 144" fill="none" aria-hidden="true">
        <ellipse cx="80" cy="124" rx="40" ry="8" fill="#c5a4e9" opacity=".23" />
        {type === 'star' && <path d="m80 16 16 33 36 5-26 25 7 36-33-17-33 17 7-36-26-25 36-5 16-33Z" fill="#ffe4a2" stroke="#e6b957" strokeWidth="4" strokeLinejoin="round" />}
        {type === 'heart' && <path d="M80 112C67 99 31 75 31 49c0-17 12-28 28-28 10 0 18 5 21 14 4-9 12-14 22-14 16 0 28 11 28 28 0 26-36 50-50 63Z" fill="#ffb7df" stroke="#dd7fba" strokeWidth="4" strokeLinejoin="round" />}
        {type === 'moon' && <path d="M110 22c-5 42-35 70-78 69 13 28 49 39 78 21 33-21 37-68 0-90Z" fill="#dfc8ff" stroke="#a780dc" strokeWidth="4" strokeLinejoin="round" />}
        <path d="M42 28c1 8 6 13 14 14-8 1-13 6-14 14-1-8-6-13-14-14 8-1 13-6 14-14Z" fill="#fff" />
        <circle cx="121" cy="105" r="4" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg className="product-art-svg" viewBox="0 0 160 144" fill="none" aria-hidden="true">
      <ellipse cx="80" cy="126" rx="43" ry="8" fill="#b999df" opacity=".22" />
      {type === 'tumbler' && <>
        <path d="M66 18V8h28v10" stroke="#9e77d1" strokeWidth="5" strokeLinecap="round" />
        <path d="M91 8h9" stroke="#9e77d1" strokeWidth="5" strokeLinecap="round" />
        <path d="M52 27h56l-5 82c-.5 8-7 14-15 14H72c-8 0-14-6-15-14l-5-82Z" fill="#f5d8ff" stroke="#ae86db" strokeWidth="4" strokeLinejoin="round" />
        <path d="M57 50h46l-3 48H60l-3-48Z" fill="#ffcae8" />
        <path d="M108 45h11c9 0 14 6 14 15v24c0 9-5 15-14 15h-8" stroke="#ae86db" strokeWidth="5" strokeLinecap="round" />
        <path d="M68 66c6-7 18-7 24 0-5 8-19 8-24 0Z" fill="#fff8fe" />
        <circle cx="76" cy="66" r="2.5" fill="#9262c0" /><circle cx="86" cy="66" r="2.5" fill="#9262c0" />
      </>}
      {type === 'cushion' && <>
        <path d="m43 49 4-31 27 19 15 0 26-19 3 31 9 13-4 40c-3 17-18 26-44 26s-41-9-44-26l-4-40Z" fill="#ffe6f3" stroke="#c18ee2" strokeWidth="4" strokeLinejoin="round" />
        <path d="M50 59c16-11 44-14 62 0 10 8 14 21 10 36-5 20-18 28-42 28-23 0-38-8-43-28-4-15 1-28 13-36Z" fill="#fff8fe" />
        <path d="M62 83q5-6 10 0M89 83q5-6 10 0" stroke="#9468ba" strokeWidth="4" strokeLinecap="round" />
        <path d="M77 93q5 5 10 0" stroke="#df85bb" strokeWidth="3" strokeLinecap="round" />
        <circle cx="58" cy="94" r="5" fill="#ffbfdc" /><circle cx="103" cy="94" r="5" fill="#ffbfdc" />
      </>}
      {(type === 'bunny' || !['tumbler', 'cushion'].includes(type)) && <>
        <path d="M55 62C40 34 43 7 58 8c15 0 20 29 24 48M84 55c3-33 15-51 28-44 13 8 5 36-7 59" fill="#ffe5f4" stroke="#bd92e4" strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="80" cy="82" rx="43" ry="39" fill="#fff8fe" stroke="#bd92e4" strokeWidth="4" />
        <ellipse cx="61" cy="85" rx="6" ry="8" fill="#8d63ba" /><ellipse cx="99" cy="85" rx="6" ry="8" fill="#8d63ba" />
        <path d="M77 97q3 4 6 0" stroke="#dd87ba" strokeWidth="3" strokeLinecap="round" />
        <circle cx="49" cy="98" r="7" fill="#ffc4df" opacity=".8" /><circle cx="111" cy="98" r="7" fill="#ffc4df" opacity=".8" />
        <path d="M70 111q10 14 20 0" fill="#e5d3fb" stroke="#bd92e4" strokeWidth="3" />
      </>}
      <path d="M28 30c1 8 6 13 14 14-8 1-13 6-14 14-1-8-6-13-14-14 8-1 13-6 14-14Z" fill="#ffe8a9" stroke="#f2c45e" strokeWidth="1.8" />
      <path d="M127 35c1 6 5 10 11 11-6 1-10 5-11 11-1-6-5-10-11-11 6-1 10-5 11-11Z" fill="#fff" stroke="#c09be9" strokeWidth="2" />
    </svg>
  );
}
