import { jsPDF } from 'jspdf';

export const downloadPrescriptionPDF = (prescription) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(10, 25, 47); // Navy
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Rural2Pharma & TeleHealth AI', 14, 15);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Digital Medical Prescription', 14, 23);

  // Doctor & Patient Info
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Doctor: ${prescription.doctor?.fullName || 'N/A'}`, 14, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${prescription.doctor?.specialization || 'General Medicine'} | ${
      prescription.doctor?.qualification || ''
    }`,
    14,
    50
  );

  doc.setFont('helvetica', 'bold');
  doc.text(`Patient: ${prescription.patient?.fullName || 'N/A'}`, 14, 62);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Age/Gender: ${prescription.patient?.age || '-'} / ${prescription.patient?.gender || '-'}`,
    14,
    68
  );
  doc.text(
    `Date: ${new Date(prescription.createdAt).toLocaleDateString()}`,
    pageWidth - 55,
    44
  );

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 74, pageWidth - 14, 74);

  // Diagnosis
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Diagnosis / Clinical Assessment:', 14, 84);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const diagLines = doc.splitTextToSize(prescription.diagnosis || '', pageWidth - 28);
  doc.text(diagLines, 14, 91);

  let y = 91 + diagLines.length * 6 + 6;

  // Medicines
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Prescribed Medicines:', 14, y);
  y += 8;

  (prescription.medicines || []).forEach((med, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`${idx + 1}. ${med.name} (${med.dosage})`, 16, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.text(`Frequency: ${med.frequency} | Duration: ${med.duration}`, 20, y);
    y += 8;
  });

  if (prescription.advice) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('Advice / Notes:', 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    const adviceLines = doc.splitTextToSize(prescription.advice, pageWidth - 28);
    doc.text(adviceLines, 14, y);
    y += adviceLines.length * 6;
  }

  if (prescription.followUpDate) {
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.text(`Follow-up Date: ${prescription.followUpDate}`, 14, y);
  }

  doc.save(`Rural2Pharma-Prescription-${prescription._id?.slice(-6) || 'Rx'}.pdf`);
};
