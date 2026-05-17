import nodemailer from 'nodemailer'

// ── Transporter (Gmail SMTP) ──────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,   // Gmail App Password (not account password)
  },
})

const FROM = `"AirCargo Special" <${process.env.EMAIL_USER}>`

// ── Shared HTML wrapper ───────────────────────────────────────────────────────
const wrap = (body) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    body { font-family: Arial, sans-serif; background:#f5f7fa; margin:0; padding:0; }
    .container { max-width:520px; margin:32px auto; background:#ffffff;
                 border-radius:12px; overflow:hidden;
                 border:1px solid #e2e8f0; }
    .header  { background:#0a3d8f; color:#ffffff; padding:28px 32px; text-align:center; }
    .header h1 { margin:0; font-size:20px; font-weight:600; }
    .header p  { margin:6px 0 0; font-size:13px; opacity:0.8; }
    .body    { padding:28px 32px; color:#334155; font-size:14px; line-height:1.7; }
    .row     { display:flex; justify-content:space-between; padding:8px 0;
               border-bottom:1px solid #f1f5f9; font-size:13px; }
    .row:last-child { border-bottom:none; }
    .label   { color:#94a3b8; }
    .value   { font-weight:600; color:#1e293b; }
    .box     { background:#f1f5f9; border-radius:8px; padding:14px 18px; margin:16px 0; }
    .btn     { display:inline-block; background:#0a3d8f; color:#ffffff !important;
               text-decoration:none; padding:12px 28px; border-radius:8px;
               font-size:14px; font-weight:600; margin-top:16px; }
    .footer  { background:#f8fafc; padding:18px 32px; text-align:center;
               font-size:11px; color:#94a3b8; border-top:1px solid #e2e8f0; }
    .badge-pending  { background:#fef9c3; color:#854d0e; padding:3px 10px; border-radius:20px; font-size:12px; }
    .badge-approved { background:#dcfce7; color:#166534; padding:3px 10px; border-radius:20px; font-size:12px; }
    .badge-rejected { background:#fee2e2; color:#991b1b; padding:3px 10px; border-radius:20px; font-size:12px; }
  </style>
</head>
<body>
  <div class="container">
    ${body}
    <div class="footer">
      © ${new Date().getFullYear()} AirCargo Special · MCA Project ·
      <a href="mailto:support@aircargo.com" style="color:#94a3b8;">support@aircargo.com</a>
    </div>
  </div>
</body>
</html>`

// ── Helper: format currency ───────────────────────────────────────────────────
const fmt  = (n) => '₹' + Number(n).toLocaleString('en-IN')
const fmtD = (d) => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })

// ─────────────────────────────────────────────────────────────────────────────
// sendBookingConfirmation
// Sent immediately when passenger creates a booking
// ─────────────────────────────────────────────────────────────────────────────
export const sendBookingConfirmation = async (booking, user) => {
  const f = booking.flightId
  const html = wrap(`
    <div class="header">
      <h1>✈ Booking confirmed</h1>
      <p>Your special item request has been received</p>
    </div>
    <div class="body">
      <p>Hi <strong>${user.name}</strong>,</p>
      <p>We've received your special item booking. Our staff will review it within 2–4 hours
         and you'll be notified by email once a decision is made.</p>
      <div class="box">
        <div class="row"><span class="label">Booking ID</span><span class="value">${booking._id}</span></div>
        <div class="row"><span class="label">Flight</span><span class="value">${f?.from} → ${f?.to} · ${f?.code}</span></div>
        <div class="row"><span class="label">Date</span><span class="value">${fmtD(f?.date)}</span></div>
        <div class="row"><span class="label">Item type</span><span class="value">${booking.category}</span></div>
        <div class="row"><span class="label">Weight</span><span class="value">${booking.weight} kg</span></div>
        <div class="row"><span class="label">Amount paid</span><span class="value">${fmt(booking.price)}</span></div>
        <div class="row"><span class="label">Status</span><span class="value"><span class="badge-pending">Pending review</span></span></div>
      </div>
      <p style="font-size:13px;color:#64748b;">
        You can track your booking status in your
        <a href="${process.env.CLIENT_URL}/dashboard" style="color:#0a3d8f;">passenger dashboard</a>.
      </p>
    </div>
  `)

  await transporter.sendMail({
    from:    FROM,
    to:      user.email,
    subject: `Booking confirmed — ${booking._id} | AirCargo Special`,
    html,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// sendBookingApproved
// Sent when staff approves a booking
// ─────────────────────────────────────────────────────────────────────────────
export const sendBookingApproved = async (booking, user) => {
  const f = booking.flightId
  const html = wrap(`
    <div class="header" style="background:#166534;">
      <h1>✅ Booking approved!</h1>
      <p>Your special item has been cleared for travel</p>
    </div>
    <div class="body">
      <p>Hi <strong>${user.name}</strong>,</p>
      <p>Great news! Your special item booking has been <strong>approved</strong> by our team.
         Your item is cleared for the flight — please present this confirmation at check-in.</p>
      <div class="box">
        <div class="row"><span class="label">Booking ID</span><span class="value">${booking._id}</span></div>
        <div class="row"><span class="label">Flight</span><span class="value">${f?.from} → ${f?.to} · ${f?.code}</span></div>
        <div class="row"><span class="label">Date</span><span class="value">${fmtD(f?.date)}</span></div>
        <div class="row"><span class="label">Item type</span><span class="value">${booking.category}</span></div>
        <div class="row"><span class="label">Status</span><span class="value"><span class="badge-approved">Approved ✓</span></span></div>
        ${booking.staffNote ? `<div class="row"><span class="label">Staff note</span><span class="value">${booking.staffNote}</span></div>` : ''}
      </div>
      <p style="font-size:13px;color:#64748b;">
        Please arrive at the airport at least 45 minutes early for special item check-in.
      </p>
      <a href="${process.env.CLIENT_URL}/dashboard" class="btn">View my booking</a>
    </div>
  `)

  await transporter.sendMail({
    from:    FROM,
    to:      user.email,
    subject: `✅ Booking approved — ${booking._id} | AirCargo Special`,
    html,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// sendBookingRejected
// Sent when staff rejects a booking
// ─────────────────────────────────────────────────────────────────────────────
export const sendBookingRejected = async (booking, user) => {
  const f = booking.flightId
  const html = wrap(`
    <div class="header" style="background:#991b1b;">
      <h1>❌ Booking rejected</h1>
      <p>Your special item request could not be approved</p>
    </div>
    <div class="body">
      <p>Hi <strong>${user.name}</strong>,</p>
      <p>Unfortunately, your special item booking has been <strong>rejected</strong> by our team.
         A full refund will be processed within 3–5 business days.</p>
      <div class="box">
        <div class="row"><span class="label">Booking ID</span><span class="value">${booking._id}</span></div>
        <div class="row"><span class="label">Flight</span><span class="value">${f?.from} → ${f?.to} · ${f?.code}</span></div>
        <div class="row"><span class="label">Item type</span><span class="value">${booking.category}</span></div>
        <div class="row"><span class="label">Status</span><span class="value"><span class="badge-rejected">Rejected</span></span></div>
        <div class="row"><span class="label">Reason</span><span class="value">${booking.staffNote}</span></div>
      </div>
      <p style="font-size:13px;color:#64748b;">
        If you believe this is an error, please
        <a href="mailto:support@aircargo.com" style="color:#0a3d8f;">contact our support team</a>
        with your Booking ID.
      </p>
      <a href="${process.env.CLIENT_URL}/declare" class="btn">Book again</a>
    </div>
  `)

  await transporter.sendMail({
    from:    FROM,
    to:      user.email,
    subject: `Booking update — ${booking._id} | AirCargo Special`,
    html,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// sendWelcomeEmail
// Sent on new passenger registration
// ─────────────────────────────────────────────────────────────────────────────
export const sendWelcomeEmail = async (user) => {
  const html = wrap(`
    <div class="header">
      <h1>✈ Welcome to AirCargo Special</h1>
      <p>Your account is ready</p>
    </div>
    <div class="body">
      <p>Hi <strong>${user.name}</strong>,</p>
      <p>Welcome aboard! Your AirCargo Special account has been created successfully.
         You can now pre-book special items for your flights — no more airport surprises.</p>
      <div class="box">
        <div class="row"><span class="label">Name</span><span class="value">${user.name}</span></div>
        <div class="row"><span class="label">Email</span><span class="value">${user.email}</span></div>
        <div class="row"><span class="label">Role</span><span class="value" style="text-transform:capitalize;">${user.role}</span></div>
      </div>
      <a href="${process.env.CLIENT_URL}/declare" class="btn">Book your first item →</a>
    </div>
  `)

  await transporter.sendMail({
    from:    FROM,
    to:      user.email,
    subject: 'Welcome to AirCargo Special ✈',
    html,
  })
}