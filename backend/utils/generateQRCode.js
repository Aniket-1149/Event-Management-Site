import QRCode from 'qrcode';

export const generateQRCode = async (bookingData) => {
  try {
    const qrData = JSON.stringify({
      bookingId: bookingData._id,
      eventId: bookingData.event,
      userId: bookingData.user,
      ticketCategory: bookingData.ticketCategory,
      quantity: bookingData.quantity,
    });
    
    const qrImage = await QRCode.toDataURL(qrData);
    return qrImage;
  } catch (error) {
    throw new Error('QR Code generation failed');
  }
};