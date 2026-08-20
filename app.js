require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true })); // parse form data
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'DoneDoc — Digital Growth for US Businesses' });
});

app.get('/services/lead-generation', (req, res) => {
  res.render('services/lead-generation', {
    title: 'Lead Generation Services — DoneDoc',
    success: false,
    error: false
  });
});

// Form submission
app.post('/services/lead-generation', async (req, res) => {
  const { name, email, phone, company, website, budget, message } = req.body;

  try {
    // Email to YOU (notification)
    await transporter.sendMail({
      from: `"DoneDoc Leads" <${process.env.EMAIL_USER}>`,
      to: process.env.NOTIFY_TO,
      subject: `🔥 New Lead: ${name} from ${company || 'Unknown Company'}`,
      html: `
        <h2>New Lead Generation Inquiry</h2>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Name</strong></td><td style="padding:8px;border:1px solid #ddd">${name}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Email</strong></td><td style="padding:8px;border:1px solid #ddd">${email}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Phone</strong></td><td style="padding:8px;border:1px solid #ddd">${phone || 'Not provided'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Company</strong></td><td style="padding:8px;border:1px solid #ddd">${company || 'Not provided'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Website</strong></td><td style="padding:8px;border:1px solid #ddd">${website || 'Not provided'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Budget</strong></td><td style="padding:8px;border:1px solid #ddd">${budget || 'Not specified'}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><strong>Message</strong></td><td style="padding:8px;border:1px solid #ddd">${message}</td></tr>
        </table>
      `
    });

    // Auto-reply to the lead
    await transporter.sendMail({
      from: `"DoneDoc" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Thanks ${name} — We'll be in touch within 24 hours`,
      html: `
        <div style="font-family:Inter,sans-serif;max-width:560px;margin:auto">
          <h2 style="color:#4F8EF7">Thanks for reaching out, ${name}!</h2>
          <p>We've received your inquiry and one of our strategists will contact you within <strong>24 business hours</strong>.</p>
          <p>In the meantime, feel free to reply to this email with any questions.</p>
          <br>
          <p>— The DoneDoc Team<br>
          <a href="https://donedoc.in">donedoc.in</a> · hello@donedoc.in<br>
          DoneDoc, Inc · PO Box 106, 888 E Jericho Tpke · Huntington Station, NY 11746</p>
        </div>
      `
    });

    res.render('services/lead-generation', {
      title: 'Lead Generation Services — DoneDoc',
      success: true,
      error: false
    });

  } catch (err) {
    console.error(err);
    res.render('services/lead-generation', {
      title: 'Lead Generation Services — DoneDoc',
      success: false,
      error: true
    });
  }
});

app.listen(3000, () => console.log('DoneDoc running at http://localhost:3000'));