
const DEFAULT_CERTIFICATE_ID = "Ikl67dk";

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function createVerifiedSeal() {
  // Smooth scalloped outer edge instead of sharp triangular spikes.
  const points = 360;
  const center = 100;
  let path = "";

  for (let i = 0; i <= points; i++) {
    const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
    const radius = 85 + 3.2 * Math.cos(24 * angle);

    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);

    path += `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)} `;
  }

  path += "Z";

  return `
    <svg
      class="verified-seal"
      viewBox="0 0 200 200"
      role="img"
      aria-label="Official verified certificate seal"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <path
          id="seal-top-text"
          d="M 37,100 A 63,63 0 0,0 163,100"
        />
        <path
          id="seal-bottom-text"
          d="M 37,100 A 63,63 0 0,1 163,100"
        />
      </defs>

      <!-- Smooth scalloped green edge -->
      <path d="${path}" fill="#63bd43"/>

      <!-- Outer white ring -->
      <circle
        cx="100" cy="100" r="79"
        fill="#087c3e"
        stroke="#ffffff"
        stroke-width="2.5"
      />

      <!-- Inner decorative ring -->
      <circle
        cx="100" cy="100" r="70"
        fill="none"
        stroke="#ffffff"
        stroke-width="1.8"
      />

      <!-- Centre ring -->
      <circle
        cx="100" cy="100" r="48"
        fill="none"
        stroke="#ffffff"
        stroke-width="1.8"
      />

      <!-- Curved top lettering -->
      <text
        class="seal-curved-text"
        text-anchor="middle"
      >
        <textPath
          href="#seal-top-text"
          startOffset="50%"
        >VERIFIED</textPath>
      </text>

      <!-- Curved bottom lettering -->
      <text
        class="seal-curved-text"
        text-anchor="middle"
      >
        <textPath
          href="#seal-bottom-text"
          startOffset="50%"
        >VERIFIED</textPath>
      </text>

      <!-- White stars -->
      <g class="seal-stars" text-anchor="middle">
        <text x="100" y="78">★ ★ ★</text>
        <text x="100" y="132">★ ★ ★</text>
      </g>

      <!-- Diagonal VERIFIED ribbon -->
      <g transform="rotate(-13 100 100)">
        <rect
          x="24" y="82"
          width="152" height="36"
          rx="2"
          fill="#63bd43"
          stroke="#ffffff"
          stroke-width="2"
        />

        <text
          class="seal-banner-text"
          x="100"
          y="108"
          text-anchor="middle"
        >VERIFIED</text>
      </g>
    </svg>
  `;
}

function showError(container, message) {
  container.innerHTML = `
    <div class="error">
      <h2>${escapeHTML(message)}</h2>
      <p>Please check the certificate link or contact InternCertify.</p>
    </div>
  `;
}

async function loadCertificate() {
  const container = document.getElementById("certificate");

  try {
    const params = new URLSearchParams(window.location.search);
    const selectedId = params.get("id") || DEFAULT_CERTIFICATE_ID;

    const response = await fetch("./certificates.json?v=7", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Certificate records could not be loaded.");
    }

    const certificates = await response.json();

    if (!Array.isArray(certificates)) {
      throw new Error("Invalid certificate data.");
    }

    const certificate = certificates.find(
      item => item.id === selectedId
    );

    if (!certificate || certificate.status !== "valid") {
      showError(container, "Certificate Not Found");
      return;
    }

    const name = escapeHTML(certificate.name);
    const course = escapeHTML(certificate.course);
    const duration = escapeHTML(certificate.duration);
    const roll = escapeHTML(certificate.roll);
    const college = escapeHTML(certificate.college);
    const branch = escapeHTML(certificate.branch);

    container.innerHTML = `
      <header class="top-bar">InternCertify</header>

      <section class="certificate-content">

        <h1>
          InternCertify Verified Certificate –
          <span class="certificate-name">${name}</span>
        </h1>

        <div class="badge-wrap">
          ${createVerifiedSeal()}
        </div>

        <p class="congrats">
          🎉 CONGRATULATIONS 🎉
        </p>

        <p class="subtext">
          It's a verified certificate from InternCertify
        </p>

        <ul class="certificate-details">
          <li>
            Learner Full Name : ${name}
          </li>
          <li>
            Internship Course : ${course}
          </li>
          <li>
            Duration : ${duration}
          </li>
          <li>
            Roll No : ${roll}
          </li>
          <li>
            College : ${college}
          </li>
          <li>
            Branch : ${branch}
          </li>
        </ul>

        <p class="note">
          The details accessed via the QR code are secure and will only
          display the information related to the learner's internship.
        </p>

      </section>
    `;

  } catch (error) {
    console.error("Verification error:", error);
    showError(
      container,
      "Unable to verify certificate. Please try again later."
    );
  }
}

loadCertificate();
