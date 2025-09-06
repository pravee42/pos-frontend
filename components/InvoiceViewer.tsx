import React, { useRef } from 'react';
import { Drawer } from './ui/Drawer';
import { Button } from './ui/Button';
import { SaleInvoice, ServiceJob, Customer, Product } from '../types';
import SaleInvoiceTemplate from './invoice/SaleInvoiceTemplate';
import ServiceInvoiceTemplate from './invoice/ServiceInvoiceTemplate';
import { generatePdf } from '../utils/pdfGenerator';

interface InvoiceViewerProps {
    isOpen: boolean;
    onClose: () => void;
    invoiceData: SaleInvoice | ServiceJob | null;
    customer: Customer | null;
    type: 'sale' | 'service';
}

export const InvoiceViewer: React.FC<InvoiceViewerProps> = ({ isOpen, onClose, invoiceData, customer, type }) => {
    const invoiceRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        if (invoiceData && customer) {
            generatePdf(invoiceData, customer, type);
        }
    };

    if (!invoiceData || !customer) return null;

    const title = type === 'sale' ? `Invoice: ${invoiceData.id}` : `Job Card: ${(invoiceData as ServiceJob).jobNo}`;

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description="Review the invoice details below."
        >
            <div className="flex-1 overflow-y-auto p-0">
                {type === 'sale' ? (
                    <SaleInvoiceTemplate ref={invoiceRef} invoice={invoiceData as SaleInvoice} customer={customer} />
                ) : (
                    <ServiceInvoiceTemplate ref={invoiceRef} invoice={invoiceData as ServiceJob} customer={customer} />
                )}
            </div>
             <div className="p-6 border-t border-border bg-background flex justify-end gap-2">
                <Button variant="secondary" onClick={handlePrint}>Print</Button>
                <Button onClick={handleDownload}>Download PDF</Button>
            </div>
        </Drawer>
    );
};
