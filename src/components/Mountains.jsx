import React from 'react';

/** Three parallax mountain layers + snow caps, drawn in SVG. */
export default function Mountains() {
  return (
    <div className="mountains" aria-hidden="true">
      <svg className="mtn mtn-back" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="mBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b4f9a" />
            <stop offset="1" stopColor="#141c45" />
          </linearGradient>
        </defs>
        <path
          fill="url(#mBack)"
          d="M0 420 L120 300 L210 350 L330 190 L420 280 L520 150 L640 300 L720 230 L820 330 L930 170 L1040 290 L1140 210 L1250 320 L1350 240 L1440 300 L1440 600 L0 600Z"
        />
        <path
          fill="#e9eefc"
          opacity=".85"
          d="M330 190 L300 230 L320 225 L338 240 L352 222 L372 236Z M520 150 L488 196 L510 188 L528 205 L545 186 L566 198Z M930 170 L898 214 L920 206 L940 222 L955 204 L975 214Z M1140 210 L1115 244 L1135 238 L1150 250 L1165 236Z"
        />
      </svg>
      <svg className="mtn mtn-mid" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="mMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24357a" />
            <stop offset="1" stopColor="#0b1033" />
          </linearGradient>
        </defs>
        <path
          fill="url(#mMid)"
          d="M0 470 L90 400 L200 440 L310 330 L420 420 L560 300 L690 430 L800 360 L900 440 L1030 320 L1160 430 L1280 370 L1440 440 L1440 600 L0 600Z"
        />
      </svg>
      <svg className="mtn mtn-front" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice">
        <path
          fill="#060a22"
          d="M0 520 L60 500 L70 470 L80 500 L120 495 L132 455 L145 495 L200 510 L260 480 L272 440 L285 480 L340 500 L420 470 L432 430 L445 470 L520 500 L600 490 L612 450 L625 490 L700 515 L780 485 L792 445 L805 485 L880 505 L960 480 L972 438 L985 480 L1060 500 L1140 478 L1152 436 L1165 478 L1240 500 L1320 485 L1332 446 L1345 485 L1440 505 L1440 600 L0 600Z"
        />
      </svg>
      <div className="mist" />
    </div>
  );
}
