
async function loadCertificate() {
  const container = document.getElementById("certificate");

  const params = new URLSearchParams(window.location.search);
  const certificateId = params.get("id");

  try {
    const response = await fetch("./certificates.json?v=2", {
  cache: "no-store"
});

    if (!response.ok) {
      throw new Error("Certificate records could not be loaded.");
    }

    const certificates = await response.json();

    // Old QR links without an ID show the original certificate.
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

    document.title = `Verified Certificate - ${certificate.name}`;

    container.innerHTML = `
      <div class="top-bar">Credential Verification</div>

      <h1>Verified Certificate – ${safe(certificate.name)}</h1>

      <div class="badge-wrap">
        <div class="verified-badge">
          <span class="small">VERIFIED</span>
          <span class="big">VERIFIED</span>
          <span class="small">RECORD</span>
        </div>
      </div>

      <div class="congrats">🎉 CONGRATULATIONS 🎉</div>

      <div class="subtext">
        It's a verified record for ${safe(certificate.name)}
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
    
