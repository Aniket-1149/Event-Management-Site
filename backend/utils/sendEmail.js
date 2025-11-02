import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendTicketEmail = async (to, eventDetails, qrCode) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: `Your Ticket for ${eventDetails.name}`,
      html: `
        <h1>Your Ticket Confirmation</h1>
        <p>Thank you for booking tickets for ${eventDetails.name}!</p>
        <h2>Event Details:</h2>
        <p>Venue: ${eventDetails.venue}</p>
        <p>Date: ${new Date(eventDetails.date).toLocaleString()}</p>
        <p>Category: ${eventDetails.ticketCategory}</p>
        <p>Quantity: ${eventDetails.quantity}</p>
        <h2>Your QR Code:</h2>
        <img src="cid:qrCode" alt="QR Code" style="width: 200px;"/>
      `,
      attachments: [{
        filename: 'qrCode.png',
        content: qrCode.split(';base64,').pop(),
        encoding: 'base64',
        cid: 'qrCode'
      }]
    });
    return info;
  } catch (error) {
    throw new Error('Email sending failed');
  }
};