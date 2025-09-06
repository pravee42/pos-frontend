import { SaleInvoice, ServiceJob, Customer } from '../types';

declare const window: any;

export const generatePdf = (invoice: SaleInvoice | ServiceJob, customer: Customer, type: 'sale' | 'service') => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const companyName = 'Abipravi Auto Mobiles';
    const companyAddress = '123 Bike Shop Lane, Auto Nagar, City, State - 123456';
    const companyContact = 'Phone: (123) 456-7890 | Email: contact@abipravi.com';
    const companyGstin = 'GSTIN: 33ABCDE1234F1Z5';

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(type === 'sale' ? 'TAX INVOICE' : 'JOB CARD / TAX INVOICE', 105, 15, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(companyName, 105, 22, { align: 'center' });
    doc.setFontSize(8);
    doc.text(companyAddress, 105, 27, { align: 'center' });
    doc.text(companyContact, 105, 31, { align: 'center' });
    doc.text(companyGstin, 105, 35, { align: 'center' });

    // Line separator
    doc.line(15, 40, 195, 40);

    // Customer and Invoice Details
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Billed To:', 15, 48);
    doc.setFont('helvetica', 'normal');
    doc.text(customer.name, 15, 53);
    doc.text(customer.address, 15, 58, { maxWidth: 80 });
    doc.text(`Phone: ${customer.phone}`, 15, 68);
    doc.text(`GSTIN: ${customer.gstin}`, 15, 73);

    const invoiceId = type === 'sale' ? (invoice as SaleInvoice).id : (invoice as ServiceJob).jobNo;
    const invoiceLabel = type === 'sale' ? 'Invoice No:' : 'Job Card No:';
    
    doc.setFont('helvetica', 'bold');
    doc.text(invoiceLabel, 130, 48);
    doc.setFont('helvetica', 'normal');
    doc.text(invoiceId, 160, 48);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Date:', 130, 53);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(invoice.date).toLocaleDateString(), 160, 53);

    if (type === 'service') {
        doc.setFont('helvetica', 'bold');
        doc.text('Vehicle:', 130, 58);
        doc.setFont('helvetica', 'normal');
        doc.text((invoice as ServiceJob).vehicleModel, 160, 58);

        doc.setFont('helvetica', 'bold');
        doc.text('KM Reading:', 130, 63);
        doc.setFont('helvetica', 'normal');
        doc.text(`${(invoice as ServiceJob).vehicleKM.toLocaleString()} km`, 160, 63);
    }
    
    let finalY = 80;

    // Items Table
    if (type === 'sale') {
        const items = (invoice as SaleInvoice).items;
        const head = [['#', 'Item Description', 'Qty', 'Rate', 'Amount']];
        const body = items.map((item, i) => [i + 1, item.productName, item.quantity, item.rate.toFixed(2), (item.quantity * item.rate).toFixed(2)]);
        
        doc.autoTable({
            startY: finalY,
            head: head,
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [220, 220, 220], textColor: 20 },
            styles: { fontSize: 8 },
        });

        finalY = doc.autoTable.previous.finalY;
    } else { // Service
        const serviceInvoice = invoice as ServiceJob;
        if (serviceInvoice.partsUsed.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.text('Parts Used', 15, finalY);
            finalY += 5;
            const head = [['#', 'Part Description', 'Qty', 'Rate', 'Amount']];
            const body = serviceInvoice.partsUsed.map((item, i) => [i + 1, item.productName, item.quantity, item.rate.toFixed(2), (item.quantity * item.rate).toFixed(2)]);
            doc.autoTable({ startY: finalY, head, body, theme: 'grid', headStyles: { fillColor: [220, 220, 220], textColor: 20 }, styles: { fontSize: 8 }});
            finalY = doc.autoTable.previous.finalY;
        }

        if (serviceInvoice.serviceCharges.length > 0) {
            finalY += 10;
            doc.setFont('helvetica', 'bold');
            doc.text('Service & Labour Charges', 15, finalY);
            finalY += 5;
            const head = [['#', 'Service Description', 'Amount']];
            const body = serviceInvoice.serviceCharges.map((c, i) => [i + 1, c.name, c.rate.toFixed(2)]);
            doc.autoTable({ startY: finalY, head, body, theme: 'grid', headStyles: { fillColor: [220, 220, 220], textColor: 20 }, styles: { fontSize: 8 }});
            finalY = doc.autoTable.previous.finalY;
        }
    }
    
    // Totals Section
    finalY += 10;
    const subtotal = type === 'sale' ? (invoice as SaleInvoice).subtotal : (invoice as ServiceJob).partsUsed.reduce((a,p) => a + p.rate * p.quantity, 0) + (invoice as ServiceJob).serviceCharges.reduce((a,c) => a + c.rate, 0);
    const gstTotal = type === 'sale' ? (invoice as SaleInvoice).gstTotal : invoice.grandTotal - subtotal;
    
    doc.setFontSize(10);
    doc.text(`Subtotal:`, 130, finalY);
    doc.text(`₹${subtotal.toFixed(2)}`, 195, finalY, { align: 'right' });
    finalY += 5;
    doc.text(`Total GST:`, 130, finalY);
    doc.text(`₹${gstTotal.toFixed(2)}`, 195, finalY, { align: 'right' });
    finalY += 5;
    doc.setLineWidth(0.5);
    doc.line(130, finalY, 195, finalY);
    finalY += 5;
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total:`, 130, finalY);
    doc.text(`₹${invoice.grandTotal.toFixed(2)}`, 195, finalY, { align: 'right' });

    // Footer
    finalY = doc.internal.pageSize.height - 40;
    doc.setLineWidth(0.5);
    doc.line(15, finalY, 195, finalY);
    finalY += 5;
    doc.setFontSize(8);
    doc.text("For " + companyName, 195, finalY + 20, { align: 'right' });
    doc.text("Authorized Signatory", 195, finalY + 25, { align: 'right' });

    doc.save(`${invoiceId}.pdf`);
};
