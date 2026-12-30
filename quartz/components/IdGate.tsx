// The identity card that greets visitors on the home page before the garden.
// Behaviour lives in quartz/static/id-card.<version>.js; looks live in
// quartz/styles/custom.scss under "Identity card gate".
export function IdGate() {
  return (
    <div
      class="id-gate"
      data-id-gate
      role="dialog"
      aria-modal="true"
      aria-labelledby="id-gate-heading"
    >
      <header class="id-gate-top">
        <span class="id-gate-brand">David’s Tensor Garden</span>
        <span class="id-gate-topright">
          <span class="id-gate-domain">dnand.xyz</span>
          <button
            type="button"
            class="id-gate-theme"
            data-theme-toggle
            aria-label="Toggle light and dark colors"
            title="Toggle colors"
          >
            <svg
              class="id-gate-sun"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            >
              <circle cx="12" cy="12" r="3.8" />
              <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
            </svg>
            <svg
              class="id-gate-moon"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linejoin="round"
            >
              <path d="M20.4 15.5A8.6 8.6 0 0 1 8.5 3.6a8.6 8.6 0 1 0 11.9 11.9Z" />
            </svg>
          </button>
        </span>
      </header>

      <div class="id-gate-stage">
        <h2 id="id-gate-heading" class="id-gate-sr">
          David Nnanna: identity card
        </h2>
        <p id="id-gate-summary" class="id-gate-sr">
          David Nnanna, IT support specialist. Credentials: CCNA and CompTIA Security+. Based in
          Raleigh, North Carolina. Flip the card for stamps: Cisco CCNA, CompTIA Security+, B.S.
          in Computer Science from Shaw University, Summa Cum Laude, 2025, plus projects
          TriagePilot, AegisNet and RedThread.
        </p>

        <div class="id-card-scene">
          <div class="id-card-tilt" data-id-tilt>
            <div
              class="id-card"
              data-id-card
              role="button"
              tabIndex={0}
              aria-pressed="false"
              aria-label="Identity card for David Nnanna. Press to flip."
              aria-describedby="id-gate-summary"
            >
              <div class="id-card-face id-card-front" aria-hidden="true">
                <div class="id-card-print" />
                <div class="id-card-foil" />
                <div class="id-card-inner">
                  <div class="id-card-head">
                    <span class="id-card-issuer">Tensor Garden</span>
                    <span class="id-card-kind">Identity Card</span>
                    <span class="id-card-number">026-001</span>
                  </div>
                  <div class="id-card-main">
                    <div class="id-card-portrait">
                      <span class="id-card-portrait-frame">
                        <img
                          src="/static/id-card-portrait.webp"
                          alt=""
                          width="480"
                          height="480"
                          loading="eager"
                          draggable={false}
                        />
                      </span>
                      <span class="id-card-sign">David Nnanna</span>
                    </div>
                    <div class="id-card-fields">
                      <div class="id-card-field">
                        <span class="id-card-label">Name</span>
                        <span class="id-card-value">David Nnanna</span>
                      </div>
                      <div class="id-card-field">
                        <span class="id-card-label">Role</span>
                        <span class="id-card-value">IT Support Specialist</span>
                      </div>
                      <div class="id-card-field">
                        <span class="id-card-label">Credentials</span>
                        <span class="id-card-value">CCNA · Security+</span>
                      </div>
                      <div class="id-card-field">
                        <span class="id-card-label">Base</span>
                        <span class="id-card-value">Raleigh, NC</span>
                      </div>
                    </div>
                  </div>
                  <div class="id-card-foot">
                    <div class="id-card-mrz">
                      <span>IDGARDEN026001&lt;DAVID&lt;NNANNA&lt;&lt;&lt;</span>
                      <span>SHAWUNIV&lt;BS&lt;CS&lt;2025&lt;SUMARALAUD</span>
                    </div>
                    <svg class="id-card-chip" viewBox="0 0 48 36" aria-hidden="true">
                      <defs>
                        <linearGradient id="id-chip-gold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0" stop-color="#efe3b6" />
                          <stop offset="0.55" stop-color="#c3ab62" />
                          <stop offset="1" stop-color="#e8d8a2" />
                        </linearGradient>
                      </defs>
                      <rect
                        x="1"
                        y="1"
                        width="46"
                        height="34"
                        rx="6.5"
                        fill="url(#id-chip-gold)"
                        stroke="#7a6a3a"
                        stroke-width="1.2"
                      />
                      <path
                        d="M16 1v34M32 1v34M1 12h46M1 24h46"
                        stroke="#7a6a3a"
                        stroke-width="1.1"
                        fill="none"
                        opacity="0.7"
                      />
                      <rect
                        x="16"
                        y="12"
                        width="16"
                        height="12"
                        rx="2.5"
                        fill="none"
                        stroke="#7a6a3a"
                        stroke-width="1.1"
                        opacity="0.8"
                      />
                      <path
                        d="M22 1v11M26 1v11M22 24v11M26 24v11"
                        stroke="#7a6a3a"
                        stroke-width="0.9"
                        opacity="0.5"
                      />
                    </svg>
                  </div>
                </div>
                <div class="id-card-gloss" />
              </div>

              <div class="id-card-face id-card-back" aria-hidden="true">
                <div class="id-card-print id-card-print-back" />
                <div class="id-card-foil id-card-foil-back" />
                <div class="id-card-passport">
                  <div class="id-card-passcol">
                    <span class="id-card-pass">PASS</span>
                    <span class="id-card-pass-sub">Tensor Garden · dnand.xyz</span>
                    <span class="id-card-pill">David Nnanna</span>
                    <span class="id-card-pill">Issued 2026 · Raleigh, NC</span>
                    <span class="id-card-barcode" />
                    <div class="id-card-passfoot">
                      <span>Tensor Garden</span>
                      <span>026-001</span>
                    </div>
                  </div>
                  <ul class="id-card-stamps">
                    <li class="id-card-cell">
                      <span class="id-stamp">
                        <b>CCNA</b>
                        <i>Cisco</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp id-stamp--long">
                        <b>Security+</b>
                        <i>CompTIA</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp id-stamp--long">
                        <b>TriagePilot</b>
                        <i>Help desk</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp id-stamp--long">
                        <b>AegisNet</b>
                        <i>Network</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp">
                        <b>B.S. CS</b>
                        <i>Shaw 2025</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp id-stamp--long">
                        <b>RedThread</b>
                        <i>Security</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp">
                        <b>Summa</b>
                        <i>Cum Laude</i>
                      </span>
                    </li>
                    <li class="id-card-cell">
                      <span class="id-stamp">
                        <b>Raleigh</b>
                        <i>NC</i>
                      </span>
                    </li>
                    <li class="id-card-cell" />
                  </ul>
                </div>
                <div class="id-card-gloss" />
              </div>
            </div>
          </div>
        </div>

        <div class="id-gate-actions">
          <button type="button" class="id-gate-flip" data-id-flip>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M4 12a8 8 0 0 1 13.66-5.66L20 8.6" />
              <path d="M20 4v4.6h-4.6" />
              <path d="M20 12a8 8 0 0 1-13.66 5.66L4 15.4" />
              <path d="M4 20v-4.6h4.6" />
            </svg>
            Flip ID
          </button>
          <a class="id-gate-proceed" data-id-proceed href="/">
            Proceed to site
            <span class="id-gate-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>

      <footer class="id-gate-foot">
        <p class="id-gate-copy">© Twenty’26 David Nnanna</p>
        <p class="id-gate-tag">
          The notes I keep, the systems I build, and the questions I’m still working through.
        </p>
      </footer>
    </div>
  )
}
