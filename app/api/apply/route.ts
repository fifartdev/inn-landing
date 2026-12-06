import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

type Lang = "gr" | "en" | "fr";
type Program = "diploma" | "fnb";

const programNames: Record<Program, string> = {
  diploma: "Diploma in Hotel Management",
  fnb: "F&B Management Program",
};

const confirmationCopy: Record<Lang, {
  subject: string;
  heading: string;
  greeting: (name: string) => string;
  body: (program: string) => string;
  fallback: string;
  team: string;
}> = {
  gr: {
    subject: "Η εγγραφή σας ολοκληρώθηκε με επιτυχία! — Inn Academy",
    heading: "Η εγγραφή σας ολοκληρώθηκε με επιτυχία!",
    greeting: (name) => `Αγαπητέ/ή <strong>${name}</strong>,`,
    body: (program) => `Σας ευχαριστούμε για το ενδιαφέρον σας στο πρόγραμμα <strong>${program}</strong> της Inn Academy. Ένας εξειδικευμένος σύμβουλος σπουδών θα επικοινωνήσει μαζί σας εντός των επόμενων ωρών για να σας καθοδηγήσει στα επόμενα βήματα και να λύσει κάθε σας απορία.`,
    fallback: "Εάν έχετε οποιαδήποτε άμεση ερώτηση, μπορείτε να επικοινωνήσετε μαζί μας στο",
    team: "Με εκτίμηση,<br/>Η Ομάδα της Inn Academy",
  },
  en: {
    subject: "Your registration is confirmed! — Inn Academy",
    heading: "Your registration is confirmed!",
    greeting: (name) => `Dear <strong>${name}</strong>,`,
    body: (program) => `Thank you for your interest in the <strong>${program}</strong> programme at Inn Academy. One of our dedicated study advisors will be in touch within the next few hours to guide you through the next steps and answer any questions you may have.`,
    fallback: "If you have any immediate questions, feel free to reach us at",
    team: "Warm regards,<br/>The Inn Academy Team",
  },
  fr: {
    subject: "Votre inscription est confirmée ! — Inn Academy",
    heading: "Votre inscription est confirmée !",
    greeting: (name) => `Cher/Chère <strong>${name}</strong>,`,
    body: (program) => `Nous vous remercions de l'intérêt que vous portez au programme <strong>${program}</strong> de l'Inn Academy. Un conseiller pédagogique dédié vous contactera dans les prochaines heures afin de vous guider dans les prochaines étapes et de répondre à toutes vos questions.`,
    fallback: "Si vous avez des questions immédiates, n'hésitez pas à nous contacter à",
    team: "Cordialement,<br/>L'équipe Inn Academy",
  },
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, email, honeypot, lang, trackingParams } = body;
  const program: Program = body.program === "fnb" ? "fnb" : "diploma";
  const programName = programNames[program];
  const trackingRows = trackingParams && typeof trackingParams === "object"
    ? Object.entries(trackingParams as Record<string, string>)
        .map(([k, v]) => `<tr>
          <td style="padding: 8px 0; color: #666;">${k}</td>
          <td style="padding: 8px 0; font-weight: bold; color: #e8622a;">${v}</td>
        </tr>`).join("")
    : "";
  const copy = confirmationCopy[(lang as Lang) ?? "gr"] ?? confirmationCopy.gr;

  // Honeypot check — bots fill this, humans don't
  if (honeypot) {
    return NextResponse.json({ ok: true });
  }

  // Basic validation
  if (!name || !phone || !email) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  try {
    await Promise.all([
      // Internal notification to Inn Academy
      resend.emails.send({
        from: "Inn Academy <info@innacademy.gr>",
        to: ["info@innacademy.gr"],
        subject: `Νέα Αίτηση — ${programName} — ${name}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0a7ea4;">Νέα Αίτηση Συμμετοχής</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; width: 140px;">Πρόγραμμα</td>
                <td style="padding: 8px 0; font-weight: bold; color: #e8622a;">${programName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; width: 140px;">Ονοματεπώνυμο</td>
                <td style="padding: 8px 0; font-weight: bold; color: #1e293b;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Τηλέφωνο</td>
                <td style="padding: 8px 0; font-weight: bold; color: #1e293b;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;">Email</td>
                <td style="padding: 8px 0; font-weight: bold; color: #1e293b;">${email}</td>
              </tr>
              ${trackingRows}
            </table>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="color: #94a3b8; font-size: 12px;">
              Αποστολή από innacademy.gr — ${new Date().toLocaleString("el-GR")}
            </p>
          </div>
        `,
      }),

      // Confirmation email to the applicant
      resend.emails.send({
        from: "Inn Academy <info@innacademy.gr>",
        to: [email],
        subject: copy.subject,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
            <div style="background: #0a7ea4; padding: 32px 40px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.3px;">
                Inn Academy
              </h1>
              <p style="margin: 6px 0 0; color: #bfecff; font-size: 13px;">
                ${programName}
              </p>
            </div>

            <div style="background: #ffffff; padding: 36px 40px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="margin: 0 0 16px; font-size: 20px; color: #0a7ea4;">
                ${copy.heading}
              </h2>

              <p style="margin: 0 0 20px; line-height: 1.7; font-size: 15px; color: #334155;">
                ${copy.greeting(name)}
              </p>

              <p style="margin: 0 0 20px; line-height: 1.7; font-size: 15px; color: #334155;">
                ${copy.body(programName)}
              </p>

              <div style="background: #f0f9ff; border-left: 4px solid #0a7ea4; padding: 16px 20px; border-radius: 4px; margin: 0 0 28px;">
                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6;">
                  ${copy.fallback}
                  <a href="mailto:info@innacademy.gr" style="color: #0a7ea4; text-decoration: none; font-weight: 600;">
                    info@innacademy.gr
                  </a>.
                </p>
              </div>

              <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.7;">
                ${copy.team}
              </p>
            </div>

            <p style="text-align: center; color: #94a3b8; font-size: 11px; margin: 20px 0 0;">
              © ${new Date().getFullYear()} Inn Academy · innacademy.gr
            </p>
          </div>
        `,
      }),
    ]);

    // Log to Airtable — awaited so the serverless function doesn't terminate before the request completes
    const airtableToken  = process.env.AIRTABLE_TOKEN;
    const airtableBaseId = process.env.AIRTABLE_BASE_ID;
    if (airtableToken && airtableBaseId) {
      const tp = (trackingParams as Record<string, string>) ?? {};
      try {
        const fields: Record<string, string> = {
          Program:        programName,
          Name:           name,
          Phone:          phone,
          Email:          email,
          Language:       lang ?? "gr",
          "UTM Source":   tp.utm_source   ?? "",
          "UTM Medium":   tp.utm_medium   ?? "",
          "UTM Campaign": tp.utm_campaign ?? "",
          GCLID:          tp.gclid        ?? "",
          Timestamp:      new Date().toISOString(),
        };
        const postLead = (f: Record<string, string>) =>
          fetch(`https://api.airtable.com/v0/${airtableBaseId}/Leads`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${airtableToken}`,
            },
            body: JSON.stringify({ fields: f }),
          });

        let atRes = await postLead(fields);
        let errBody = atRes.ok ? "" : await atRes.text();

        // If the "Program" column doesn't exist in Airtable yet, still log the lead without it
        if (!atRes.ok && errBody.includes("UNKNOWN_FIELD_NAME")) {
          console.error('[Airtable] "Program" column missing in Leads table — logging lead without it');
          const { Program: _omit, ...withoutProgram } = fields;
          atRes = await postLead(withoutProgram);
          errBody = atRes.ok ? "" : await atRes.text();
        }

        if (!atRes.ok) {
          console.error(`[Airtable] ${atRes.status} ${atRes.statusText}:`, errBody);
        }
      } catch (err) {
        console.error("[Airtable] fetch failed:", err);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
