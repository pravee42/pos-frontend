import React from 'react';
import { ServiceJob, Customer } from '../../types';
import { numberToWords } from '../../utils/helpers';

interface ServiceInvoiceTemplateProps {
    invoice: ServiceJob;
    customer: Customer;
}

const ServiceInvoiceTemplate = React.forwardRef<HTMLDivElement, ServiceInvoiceTemplateProps>(({ invoice, customer }, ref) => {

    const partsSubtotal = invoice.partsUsed.reduce((acc, p) => acc + (p.quantity * p.rate), 0);
    const chargesSubtotal = invoice.serviceCharges.reduce((acc, c) => acc + c.rate, 0);
    const subtotal = partsSubtotal + chargesSubtotal;

    const partsGst = invoice.partsUsed.reduce((acc, p) => acc + (p.quantity * p.rate * p.gst / 100), 0);
    const chargesGst = invoice.serviceCharges.reduce((acc, c) => acc + (c.rate * c.gst / 100), 0);
    const totalGst = partsGst + chargesGst;
    
    return (
        <div id="printable-invoice" ref={ref} className="bg-white text-black text-sm p-4 font-sans">
            <header className="text-center mb-4 border-b-2 border-black pb-2">
                <h1 className="text-2xl font-bold">JOB CARD / TAX INVOICE</h1>
                <h2 className="text-xl font-semibold">Abipravi Auto Mobiles</h2>
                <p>123 Bike Shop Lane, Auto Nagar, City, State - 123456</p>
                <p>Phone: (123) 456-7890 | Email: contact@abipravi.com</p>
                <p>GSTIN: 33ABCDE1234F1Z5</p>
            </header>

            <section className="grid grid-cols-2 gap-4 mb-4 border-b border-black pb-2">
                <div>
                    <h3 className="font-bold mb-1">Customer Details:</h3>
                    <p className="font-semibold">{customer.name}</p>
                    <p>{customer.address}</p>
                    <p>Phone: {customer.phone}</p>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">Job Card No:</span> {invoice.jobNo}</p>
                    <p><span className="font-bold">Date:</span> {new Date(invoice.date).toLocaleDateString()}</p>
                    <p><span className="font-bold">Vehicle:</span> {invoice.vehicleModel}</p>
                    <p><span className="font-bold">KM Reading:</span> {invoice.vehicleKM.toLocaleString()} km</p>
                </div>
            </section>
            
            {invoice.partsUsed.length > 0 && (
                <>
                <h3 className="font-bold mb-1">Parts Used</h3>
                <table className="w-full mb-4 border-collapse border border-black">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-black p-1 text-left">#</th>
                            <th className="border border-black p-1 text-left">Part Description</th>
                            <th className="border border-black p-1 text-right">Qty</th>
                            <th className="border border-black p-1 text-right">Rate</th>
                            <th className="border border-black p-1 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.partsUsed.map((item, index) => (
                            <tr key={item.productId}>
                                <td className="border border-black p-1">{index + 1}</td>
                                <td className="border border-black p-1">{item.productName}</td>
                                <td className="border border-black p-1 text-right">{item.quantity}</td>
                                <td className="border border-black p-1 text-right">{item.rate.toFixed(2)}</td>
                                <td className="border border-black p-1 text-right">{(item.quantity * item.rate).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </>
            )}

            {invoice.serviceCharges.length > 0 && (
                <>
                <h3 className="font-bold mb-1">Service & Labour Charges</h3>
                <table className="w-full mb-4 border-collapse border border-black">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-black p-1 text-left">#</th>
                            <th className="border border-black p-1 text-left">Service Description</th>
                            <th className="border border-black p-1 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.serviceCharges.map((charge, index) => (
                            <tr key={index}>
                                <td className="border border-black p-1">{index + 1}</td>
                                <td className="border border-black p-1">{charge.name}</td>
                                <td className="border border-black p-1 text-right">{charge.rate.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </>
            )}

            <section className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                    <p className="font-bold">Amount in Words:</p>
                    <p className="capitalize">{numberToWords(Math.round(invoice.grandTotal))} Only</p>
                </div>
                <div className="space-y-1">
                    <div className="flex justify-between"><span className="font-semibold">Subtotal:</span> <span>₹{subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="font-semibold">Total GST:</span> <span>₹{totalGst.toFixed(2)}</span></div>
                    <div className="flex justify-between border-t border-black mt-1 pt-1 font-bold text-base"><span >Grand Total:</span> <span>₹{invoice.grandTotal.toFixed(2)}</span></div>
                </div>
            </section>

            <footer className="border-t-2 border-black pt-2 mt-4 text-xs">
                <p className="font-bold mb-1">Notes:</p>
                <p>Thank you for your business!</p>
                <div className="mt-12 flex justify-between items-end">
                    <div>
                        <p>Customer's Signature</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold">For Abipravi Auto Mobiles</p>
                        <div className="h-10"></div>
                        <p>Authorized Signatory</p>
                    </div>
                </div>
            </footer>
        </div>
    );
});

export default ServiceInvoiceTemplate;
