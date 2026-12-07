
async function loadCertificate() {
  const container = document.getElementById("certificate");

  const params = new URLSearchParams(window.location.search);
  const certificateId = params.get("id");

  try {
    const response = await fetch("./certificates.json?v=3", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Certificate records could not be loaded.");
    }

    const certificates = await response.json();

    // Preserve the original QR fallback.
    const oldCertificateId = "Ikl67dk";
    const selectedId = certificateId || oldCertificateId;

    const certificate = certificates.find(
      item => item.id === selectedId
    );

    if (!certificate) {
      container.innerHTML = `
        <div class="error">
          <h2>Certificate Not Found</h2>
          <p>We could not find a matching certificate record.</p>
        </div>
      `;
      return;
    }

    if (certificate.status !== "valid") {
      container.innerHTML = `
        <div class="error">
          <h2>Certificate Not Valid</h2>
          <p>This certificate is not currently valid.</p>
        </div>
      `;
      return;
    }

    const safe = value => String(value ?? "")
      .replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]);

    // Generate the decorative scalloped seal.
    const sealPoints = Array.from({ length: 64 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 64 - Math.PI / 2;
      const radius = i % 2 === 0 ? 112 : 103;

      return `${150 + radius * Math.cos(angle)},${150 + radius * Math.sin(angle)}`;
    }).join(" ");

    const seal = `
      <svg class="verified-seal"
           viewBox="0 0 300 300"
           role="img"
           aria-label="Verified certificate seal">

        <defs>
          <path id="topSealText"
            d="M 75,150 A 75,75 0 0,1 225,150" />
          <path id="bottomSealText"
            d="M 75,150 A 75,75 0 0,0 225,150" />
        </defs>

        <polygon points="${sealPoints}" fill="#62bd32"/>

        <circle cx="150" cy="150" r="96"
                fill="#62bd32" stroke="#ffffff" stroke-width="4"/>

        <circle cx="150" cy="150" r="77"
                fill="#287e27" stroke="#ffffff" stroke-width="3"/>

        <circle cx="150" cy="150" r="62"
                fill="none" stroke="#ffffff" stroke-width="2"/>

        <text class="seal-curve">
          <textPath href="#topSealText"
                    startOffset="50%" text-anchor="middle">
            VERIFIED
          </textPath>
        </text>

        <text class="seal-stars" x="150" y="117"
              text-anchor="middle">★ ★ ★</text>

        <text class="seal-stars" x="150" y="192"
              text-anchor="middle">★ ★ ★</text>

        <text class="seal-curve">
          <textPath href="#bottomSealText"
                    startOffset="50%" text-anchor="middle">
            VERIFIED
          </textPath>
        </text>

        <g transform="rotate(-17 150 150)">
          <rect x="16" y="127" width="268" height="57"
                rx="8" fill="#62bd32"
                stroke="#ffffff" stroke-width="3"/>

          <text x="150" y="169"
                text-anchor="middle"
                class="seal-banner-text">
            VERIFIED
          </text>
        </g>
      </svg>
    `;

    document.title = `Verified Certificate - ${certificate.name}`;

    container.innerHTML = `
      <div class="top-bar">Kaelix Sec</div>

      <h1>Kaelix Sec Verified Certificate – ${safe(certificate.name)}</h1>

      <div class="badge-wrap">
        ${seal}
      </div>

      <div class="congrats">🎉 CONGRATULATIONS 🎉</div>

      <div class="subtext">
        It's a verified certificate from Kaelix Sec
      </div>

      <ul class="certificate-details">
        <li>Learner Full Name: ${safe(certificate.name)}</li>
        <li>Internship Course: ${safe(certificate.course)}</li>
        <li>Duration: ${safe(certificate.duration)}</li>
        <li>Roll No: ${safe(certificate.roll)}</li>
        <li>College: ${safe(certificate.college)}</li>
        <li>Address: ${safe(certificate.address)}</li>
        <li>Branch: ${safe(certificate.branch)}</li>
        <li>Certificate ID: ${safe(certificate.id)}</li>
      </ul>

      <div class="note">
        The details accessed via the QR code are for viewing
        the learner's recorded programme information.
      </div>
    `;

  } catch (error) {
    container.innerHTML = `
      <div class="error">
        <h2>Unable to Verify</h2>
        <p>Please try again later.</p>
      </div>
    `;

    console.error(error);
  }
}

loadCertificate();
