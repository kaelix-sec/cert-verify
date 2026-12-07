
async function loadCertificate() {
  const container = document.getElementById("certificate");

  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const certificateId = params.get("id");

  try {
    const response = await fetch("./certificates.json?v=4", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Certificate records could not be loaded.");
    }

    const certificates = await response.json();

    // Preserve the original certificate fallback.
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

    // Create a smooth, rounded scalloped outline.
    function createScallopPath() {
      const center = 150;
      const outerRadius = 113;
      const innerRadius = 104;
      const lobes = 16;
      const points = [];

      for (let i = 0; i < lobes * 2; i++) {
        const angle = (Math.PI * 2 * i) / (lobes * 2)
          - Math.PI / 2;

        const radius = i % 2 === 0
          ? outerRadius
          : innerRadius;

        points.push({
          x: center + radius * Math.cos(angle),
          y: center + radius * Math.sin(angle)
        });
      }

      const midpoint = (a, b) => ({
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2
      });

      let path = "";

      const first = midpoint(
        points[points.length - 1],
        points[0]
      );

      path = `M ${first.x} ${first.y}`;

      points.forEach((point, index) => {
        const next = points[(index + 1) % points.length];
        const middle = midpoint(point, next);

        path += ` Q ${point.x} ${point.y} ${middle.x} ${middle.y}`;
      });

      return path + " Z";
    }

    const scallop = createScallopPath();

    const seal = `
      <svg
        class="verified-seal"
        viewBox="0 0 300 300"
        role="img"
        aria-label="Verified certificate seal"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <path
            id="sealTopText"
            d="M 75 150 A 75 75 0 0 1 225 150"
          />

          <path
            id="sealBottomText"
            d="M 75 150 A 75 75 0 0 0 225 150"
          />
        </defs>

        <!-- Green scalloped outer seal -->
        <path
          d="${scallop}"
          fill="#63bd32"
          stroke="#ffffff"
          stroke-width="2.5"
        />

        <!-- Outer circular ring -->
        <circle
          cx="150"
          cy="150"
          r="96"
          fill="#63bd32"
          stroke="#ffffff"
          stroke-width="3.5"
        />

        <!-- Inner dark green circle -->
        <circle
          cx="150"
          cy="150"
          r="76"
          fill="#27812b"
          stroke="#ffffff"
          stroke-width="3"
        />

        <!-- Inner circular detail -->
        <circle
          cx="150"
          cy="150"
          r="61"
          fill="none"
          stroke="#ffffff"
          stroke-width="2"
        />

        <!-- Upper curved lettering -->
        <text class="seal-curved-text">
          <textPath
            href="#sealTopText"
            startOffset="50%"
            text-anchor="middle"
          >VERIFIED</textPath>
        </text>

        <!-- Upper stars -->
        <text
          class="seal-stars"
          x="150"
          y="119"
          text-anchor="middle"
        >★ ★ ★</text>

        <!-- Lower stars -->
        <text
          class="seal-stars"
          x="150"
          y="193"
          text-anchor="middle"
        >★ ★ ★</text>

        <!-- Lower curved lettering -->
        <text class="seal-curved-text">
          <textPath
            href="#sealBottomText"
            startOffset="50%"
            text-anchor="middle"
          >VERIFIED</textPath>
        </text>

        <!-- Diagonal verification ribbon -->
        <g transform="rotate(-17 150 150)">

          <rect
            x="12"
            y="124"
            width="276"
            height="58"
            rx="8"
            fill="#63bd32"
            stroke="#ffffff"
            stroke-width="3"
          />

          <text
            x="150"
            y="166"
            text-anchor="middle"
            class="seal-banner-text"
          >VERIFIED</text>

        </g>
      </svg>
    `;

    document.title =
      `Verified Certificate - ${certificate.name}`;

    container.innerHTML = `
      <header class="top-bar">
        Kaelix Sec
      </header>

      <h1>
        Kaelix Sec Verified Certificate – ${safe(certificate.name)}
      </h1>

      <div class="badge-wrap">
        ${seal}
      </div>

      <div class="congrats">
        🎉 CONGRATULATIONS 🎉
      </div>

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
