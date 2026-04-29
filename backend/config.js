require('dotenv').config();

const config = {
  port: process.env.PORT || 3000,
  adminPassword: process.env.ADMIN_PASSWORD || 'barbearia123',
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    whatsappNumber: process.env.TWILIO_WHATSAPP_NUMBER,
    donoNumber: process.env.DONO_WHATSAPP_NUMBER
  },
  horarios: {
    abertura: 8, // 8:00
    fechamento: 18, // 18:00
    pausaInicio: 12, // 12:00
    pausaFim: 13.5, // 13:30
    intervaloMinutos: 30
  }
};

module.exports = config;