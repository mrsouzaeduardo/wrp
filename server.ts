import express from "express";
import path from "path";
import dns from "dns";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

// Ensure ipv4 bindings work nicely
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// API endpoint for sending commercial quote requests via SMTP
app.post("/api/send-email", async (req, res) => {
  const { nome, email, telefone, mensagem, project_type, estimated_area, budget_range, estimated_value } = req.body;

  if (!nome || !telefone) {
    return res.status(400).json({ error: "Nome e telefone com WhatsApp são campos obrigatórios." });
  }

  // Helper definitions for briefing standard labels
  const getProjectLabel = (type: string) => {
    switch (type) {
      case "residential": return "Residencial Alto Padrão";
      case "commercial": return "Comercial & Edifícios";
      case "reforma": return "Reformas & Reforços Estruturais";
      default: return type || "Não informado";
    }
  };

  const getBudgetLabel = (range: string) => {
    switch (range) {
      case "economico": return "Econômico (Acabamento Básico)";
      case "standard": return "Standard (Médio Padrão)";
      case "alto-padrao": return "Luxo (Alto Padrão WRP)";
      default: return range || "Não informado";
    }
  };

  try {
    const host = process.env.SMTP_HOST || "smtp-upmail.sighost.com.br";
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER || "scanner@printti.com.br";
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || "suporte@dapper.com.br";
    const to = "wrpcontrutora@outlook.com.br";

    // Debugging info logs
    console.log(`Email sending process initialized for: ${nome}`);
    console.log(`SMTP Settings: host=${host}, port=${port}, user=${user}, from=${from}, to=${to}`);

    if (!pass) {
      console.warn("SMTP_PASS is not configured in environment variables. Connection will default to empty password.");
    }

    // Creating SMTP transport
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for 587 or other ports
      auth: {
        user,
        pass: pass || "",
      },
      tls: {
        rejectUnauthorized: false // bypass potential SSL/TLS custom certificate check alerts
      }
    });

    // Verify SMTP connection before attempting send
    try {
      await transporter.verify();
      console.log("SMTP connection verified successfully.");
    } catch (verifyError: any) {
      console.error("SMTP pre-verification failed:", verifyError);
      // We will still try to send since some servers authenticate per message, but we output warning
    }

    // Formulate pristine construction email alert
    const sanitizedTelefone = telefone.replace(/\D/g, "");
    
    // Conditionally render budget briefing section inside target email
    const isBriefing = !!project_type;
    const subjectPrefix = isBriefing ? "📐 NOVO BRIEFING & ESTIMATIVA DE OBRA" : "🚨 Nova Solicitação de Orçamento";

    const briefingHtml = isBriefing ? `
      <div style="background-color: #fcf8f2; border: 1px dashed #d97706; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
        <p style="margin: 0 0 12px 0; color: #d97706; font-size: 11px; font-family: monospace; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;">
          📐 Estimador de Orçamentos WRP (Briefing de Obra):
        </p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr style="border-bottom: 1px solid #fed7aa;">
            <td style="padding: 8px 0; color: #7c2d12; font-weight: bold; width: 151px;">Tipo de Serviço:</td>
            <td style="padding: 8px 0; color: #2d3748; font-weight: bold;">${getProjectLabel(project_type)}</td>
          </tr>
          <tr style="border-bottom: 1px solid #fed7aa;">
            <td style="padding: 8px 0; color: #7c2d12; font-weight: bold;">Área Estimada:</td>
            <td style="padding: 8px 0; color: #2d3748; font-weight: bold;">${estimated_area} m²</td>
          </tr>
          <tr style="border-bottom: 1px solid #fed7aa;">
            <td style="padding: 8px 0; color: #7c2d12; font-weight: bold;">Padrão Técnico:</td>
            <td style="padding: 8px 0; color: #2d3748;">${getBudgetLabel(budget_range)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #7c2d12; font-weight: bold; font-size: 14px;">Preço Estimado Preliminar:</td>
            <td style="padding: 8px 0; color: #d97706; font-size: 15px; font-weight: 1000; font-family: monospace;">${estimated_value}</td>
          </tr>
        </table>
      </div>
    ` : "";

    const mailOptions = {
      from: `WRP Construtora <${from}>`,
      to,
      replyTo: email || undefined,
      subject: `${subjectPrefix} - ${nome}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-top: 5px solid #d97706; padding: 24px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #0f172a; margin: 0; font-family: 'Times New Roman', serif; letter-spacing: 1px; font-size: 22px;">
              WRP CONSTRUTORA & ENGENHARIA
            </h2>
            <p style="color: #64748b; font-size: 11px; font-family: monospace; text-transform: uppercase; margin: 4px 0 0 0; tracking: 1.5px;">
              Notificação Técnica Avançada de Novo Lead
            </p>
          </div>
          
          <div style="border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; padding: 16px 0; margin-bottom: 20px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 6px 0; color: #475569; font-size: 13px; font-family: monospace; width: 140px; font-weight: bold;">NOME DO LEAD:</td>
                <td style="padding: 6px 0; color: #0f172a; font-size: 14px; font-weight: bold;">${nome}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #475569; font-size: 13px; font-family: monospace; font-weight: bold;">WHATSAPP:</td>
                <td style="padding: 6px 0; color: #0f172a; font-size: 14px;">
                  <a href="https://wa.me/55${sanitizedTelefone}" style="color: #059669; text-decoration: none; font-weight: bold;" target="_blank">
                    ${telefone} (Falar no WhatsApp ↗)
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #475569; font-size: 13px; font-family: monospace; font-weight: bold;">E-MAIL:</td>
                <td style="padding: 6px 0; color: #0f172a; font-size: 14px;">
                  ${email ? `<a href="mailto:${email}" style="color: #2563eb; text-decoration: none;">${email}</a>` : `<span style="color: #94a3b8; font-style: italic;">Não informado</span>`}
                </td>
              </tr>
            </table>
          </div>
          
          ${briefingHtml}

          <div style="background-color: #f8fafc; border-left: 4px solid #d97706; padding: 16px; margin-bottom: 24px;">
            <p style="margin: 0 0 8px 0; color: #475569; font-size: 11px; font-family: monospace; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;">
              Mensagem e Observações do Cliente:
            </p>
            <p style="margin: 0; color: #1e293b; font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; font-family: Arial, sans-serif;">
              ${mensagem || "Sem observações adicionais inseridas."}
            </p>
          </div>
          
          <div style="background-color: #f1f5f9; padding: 12px; border: 1px solid #e2e8f0; border-radius: 4px; text-align: center; margin-bottom: 24px;">
            <p style="margin: 0; color: #334155; font-size: 11px; font-weight: bold; font-family: monospace;">
              ℹ️ AÇÃO RECOMENDADA:
            </p>
            <p style="margin: 4px 0 0 0; color: #475569; font-size: 12px; font-family: Arial, sans-serif;">
              Clique no número de WhatsApp acima para iniciar o atendimento consultivo comercial de alto padrão com este lead.
            </p>
          </div>
          
          <div style="border-top: 1px solid #f1f5f9; padding-top: 16px; text-align: center;">
            <p style="margin: 0; color: #94a3b8; font-size: 10px; font-family: monospace;">
              Este e-mail foi encaminhado automaticamente pelo sistema web da WRP Construtora.<br />
              Servidor SMTP: ${host} | Remetente Autenticado: ${user}
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Nodemailer report: Email delivered successfully. Message ID:", info.messageId);

    return res.json({ success: true, messageId: info.messageId });
  } catch (error: any) {
    console.error("Nodemailer report: Email failed during delivery process:", error);
    return res.status(500).json({
      error: "Ocorreu um erro no servidor SMTP ao tentar transmitir o e-mail.",
      details: error.message || error.toString()
    });
  }
});

// Serve static build or setup Vite middleware
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Joined Vite Dev Server Middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from production dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WRP Construtora backend running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
