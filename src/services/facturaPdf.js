import fleetLogo from '../assets/Fleet.png';

function cargarImagen(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo cargar el logo de FleetTrackPro.'));
    image.src = src;
  });
}

function fechaLocal(fecha) {
  if (!fecha) return '—';
  const [year, month, day] = fecha.substring(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-PE');
}

function texto(doc, label, value, x, y) {
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text(label, x, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 27, 61);
  doc.text(String(value || '—'), x + 42, y);
}

export async function descargarFacturaPdf(factura) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const logo = await cargarImagen(fleetLogo);
  const emisor = {
    nombre: import.meta.env.VITE_ISSUER_NAME || 'FleetTrackPro',
    ruc: import.meta.env.VITE_ISSUER_RUC || '',
    direccion: import.meta.env.VITE_ISSUER_ADDRESS || '',
    email: import.meta.env.VITE_ISSUER_EMAIL || '',
  };

  doc.addImage(logo, 'PNG', 16, 12, 20, 20);
  doc.setTextColor(15, 27, 61);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(emisor.nombre, 42, 19);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Documento interno de facturación SaaS', 42, 25);
  if (emisor.ruc) doc.text(`RUC ${emisor.ruc}`, 42, 30);
  if (emisor.direccion) doc.text(emisor.direccion, 194, 19, { align: 'right', maxWidth: 75 });
  if (emisor.email) doc.text(emisor.email, 194, 30, { align: 'right' });

  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.8);
  doc.line(16, 38, 194, 38);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 27, 61);
  doc.text(`Factura ${factura.numero_factura || ''}`, 16, 51);

  doc.setFontSize(10);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(16, 57, 178, 35, 2, 2, 'F');
  texto(doc, 'Cliente:', factura.razon_social_empresa || factura.nombre_empresa, 21, 67);
  texto(doc, 'RUC:', factura.ruc_empresa, 21, 76);
  texto(doc, 'Dirección:', factura.direccion_empresa, 21, 85);

  texto(doc, 'Periodo:', factura.periodo_facturado, 16, 105);
  texto(doc, 'Emisión:', fechaLocal(factura.fecha_emision), 16, 114);
  texto(doc, 'Vencimiento:', fechaLocal(factura.fecha_vencimiento), 16, 123);
  texto(doc, 'Estado:', factura.nombre_estado, 110, 105);
  texto(doc, 'Fecha de pago:', fechaLocal(factura.fecha_pago), 110, 114);
  texto(doc, 'Método:', factura.nombre_metodo_pago, 110, 123);
  texto(doc, 'Referencia:', factura.referencia_pago, 110, 132);

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(16, 145, 178, 28, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text('MONTO FACTURADO', 25, 156);
  doc.setFontSize(18);
  doc.setTextColor(15, 118, 110);
  const simbolo = factura.moneda === 'PEN' ? 'S/' : factura.moneda;
  const monto = Number(factura.monto || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  doc.text(`${simbolo} ${monto}`, 185, 162, { align: 'right' });

  doc.setFillColor(255, 247, 237);
  doc.roundedRect(16, 184, 178, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(154, 52, 18);
  doc.text('DOCUMENTO INTERNO NO TRIBUTARIO', 105, 191, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('No reemplaza un comprobante electrónico validado por SUNAT.', 105, 197, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generado el ${new Date().toLocaleString('es-PE')} desde el panel administrativo de FleetTrackPro.`, 105, 282, { align: 'center' });

  const nombreSeguro = (factura.numero_factura || `factura-${factura.id_factura}`).replace(/[^a-zA-Z0-9-_]/g, '-');
  doc.save(`${nombreSeguro}.pdf`);
}
