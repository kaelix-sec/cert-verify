
const OLD_CERTIFICATE_ID = "Ikl67dk";

async function loadCertificate() {
  const container = document.getElementById("certificate");

  try {
    const params = new URLSearchParams(window.location.search);
    const selectedId = params.get("id") || OLD_CERTIFICATE_ID;

    const response = await fetch("./certificates.json?v=6", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Unable to load certificate records.");
    }

    const certificates = await response.json();

    const certificate = certificates.find(
      item => item.id === selectedId
    );

    if (!certificate || certificate.status !== "valid") {
      showError(container, "Certificate Not Found");
      return;
    }

    const safe = value =>
      String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]);

    // Keep initials and first names together.
    const displayName = safe(certificate.name).replace(
      /^([A-Za-z]\.?)\s+([A-Za-z]+)/,
      "$1&nbsp;$2"
    );

    const seal = createVerifiedSeal();

    container.innerHTML = `
      <div class="top-bar">InternCertify</div>

      <h1>
        InternCertify Verified Certificate –
        <span class="certificate-name">${displayName}</span>
      </h1>

      <div class="badge-wrap">
        ${seal}
      </div>

      <p class="congrats">
        Congratulations, ${displayName}!
      </p>

      <p class="subtext">
        This certificate has been successfully verified.
      </p>

      <ul class="certificate-details">
        <li><strong>Certificate ID:</strong> ${safe(certificate.id)}</li>
        <li><strong>Name:</strong> ${displayName}</li>
        <li><strong>Course:</strong> ${safe(certificate.course)}</li>
        <li><strong>Duration:</strong> ${safe(certificate.duration)}</li>
        <li><strong>Roll Number:</strong> ${safe(certificate.roll)}</li>
        <li><strong>College:</strong> ${safe(certificate.college)}</li>
        <li><strong>Address:</strong> ${safe(certificate.address)}</li>
        <li><strong>Branch:</strong> ${safe(certificate.branch)}</li>
        <li><strong>Status:</strong> <span class="valid-status">Valid</span></li>
      </ul>

      <p class="note">
        This certificate is officially verified by InternCertify.
      </p>
    `;

  } catch (error) {
    console.error("Certificate verification error:", error);
    showError(container, "Unable to verify certificate. Please try again later.");
  }
}

function createVerifiedSeal() {
  const centerX = 100;
  const centerY = 100;
  const outerRadius = 88;
  const points = 72;
  const innerRadius = 81;

  let path = "";

  for (let i = 0; i < points; i++) {
    const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;

    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;

    path += `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)} `;
  }

  path += "Z";

  return `
    <svg
      class="verified-seal"
      viewBox="0 0 200 200"
      role="img"
      aria-label="Verified certificate seal"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <path
          id="interncertify-top-curve"
          d="M 38,100 A 62,62 0 0,1 162,100"
        />
        <path
          id="interncertify-bottom-curve"
          d="M 32,112 A 68,68 0 0,0 168,112"
        />
      </defs>

      <path d="${path}" fill="#087a3c"/>

      <circle cx="100" cy="100" r="79"
        fill="#087a3c" stroke="#ffffff" stroke-width="2"/>

      <circle cx="100" cy="100" r="70"
        fill="none" stroke="#ffffff" stroke-width="1.5"/>

      <circle cx="100" cy="100" r="49"
        fill="none" stroke="#ffffff" stroke-width="1.5"/>

      <text fill="#ffffff" font-size="11"
        font-weight="700" letter-spacing="1.2">
        <textPath href="#interncertify-top-curve"
          startOffset="50%" text-anchor="middle">
          INTERN CERTIFY
        </textPath>
      </text>

      <text fill="#ffffff" font-size="9"
        font-weight="700" letter-spacing="1">
        <textPath href="#interncertify-bottom-curve"
          startOffset="50%" text-anchor="middle">
          OFFICIAL VERIFICATION
        </textPath>
      </text>

      <g fill="#ffffff">
        <path d="M38 96 l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z"/>
        <path d="M162 96 l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z"/>
      </g>

      <g transform="rotate(-12 100 100)">
        <rect x="27" y="82" width="146" height="36"
          rx="2" fill="#087a3c"
          stroke="#ffffff" stroke-width="2"/>

        <text x="100" y="106"
          text-anchor="middle"
          fill="#ffffff"
          font-size="21"
          font-weight="900"
          letter-spacing="1">
          VERIFIED
        </text>
      </g>
    </svg>
  `;
}

function showError(container, message) {
  container.innerHTML = `
    <div class="error">
      <h2>${message}</h2>
      <p>Please check the certificate link or contact InternCertify.</p>
    </div>
  `;
}

loadCertificate();
