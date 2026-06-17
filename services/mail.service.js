function parseList(v) {

  return String(v || "")

    .split(",")

    .map(s => s.trim())

    .filter(Boolean);
}

export async function sendMail({ to, subject, text, html }) {

  const provider = process.env.MAIL_PROVIDER || "resend";

  if (provider !== "resend") {

    throw new Error("MAIL_PROVIDER no soportado en este servicio (usa resend).");

  }

  const recipients = to ? parseList(to) : parseList(process.env.MAIL_TO);
  const payload = {

    from: process.env.MAIL_FROM,

    to: recipients,

    subject,

    text,

    html,

  };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) throw new Error(`Resend error ${res.status}: ${JSON.stringify(data)}`);

  return data;

}
