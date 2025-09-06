import React from 'react';
import { SaleInvoice, Customer } from '../../types';
import { numberToWords } from '../../utils/helpers';

interface SaleInvoiceTemplateProps {
    invoice: SaleInvoice;
    customer: Customer;
}

const SaleInvoiceTemplate = React.forwardRef<HTMLDivElement, SaleInvoiceTemplateProps>(({ invoice, customer }, ref) => {
    
    const gstRate = invoice.items.length > 0 ? invoice.items[0].gst : 0;
    const halfGst = gstRate / 2;
    const subtotal = invoice.items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
    const cgstTotal = subtotal * (halfGst / 100);
    const sgstTotal = subtotal * (halfGst / 100);

    return (
        <div id="printable-invoice" ref={ref} className="bg-white text-black text-sm p-4 font-sans">
            <header className="text-center mb-4 border-b-2 border-black pb-2">
                <h1 className="text-2xl font-bold">TAX INVOICE</h1>
                <h2 className="text-xl font-semibold">Abipravi Auto Mobiles</h2>
                <p>123 Bike Shop Lane, Auto Nagar, City, State - 123456</p>
                <p>Phone: (123) 456-7890 | Email: contact@abipravi.com</p>
                <p>GSTIN: 33ABCDE1234F1Z5</p>
            </header>

            <section className="grid grid-cols-2 gap-4 mb-4 border-b border-black pb-2">
                <div>
                    <h3 className="font-bold mb-1">Billed To:</h3>
                    <p className="font-semibold">{customer.name}</p>
                    <p>{customer.address}</p>
                    <p>Phone: {customer.phone}</p>
                    <p>GSTIN: {customer.gstin}</p>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">Invoice No:</span> {invoice.id}</p>
                    <p><span className="font-bold">Date:</span> {new Date(invoice.date).toLocaleDateString()}</p>
                </div>
            </section>
            
            <table className="w-full mb-4 border-collapse border border-black">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border border-black p-1 text-left">#</th>
                        <th className="border border-black p-1 text-left">Item Description</th>
                        <th className="border border-black p-1 text-right">Qty</th>
                        <th className="border border-black p-1 text-right">Rate</th>
                        <th className="border border-black p-1 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {invoice.items.map((item, index) => (
                        <tr key={item.productId}>
                            <td className="border border-black p-1">{index + 1}</td>
                            <td className="border border-black p-1">{item.product_name}</td>
                            <td className="border border-black p-1 text-right">{item?.quantity}</td>
                            <td className="border border-black p-1 text-right">{item?.rate}</td>
                            <td className="border border-black p-1 text-right">{(item?.quantity * item.rate).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <section className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                    <p className="font-bold">Amount in Words:</p>
                    <p className="capitalize">{numberToWords(Math.round(invoice.grandTotal))} Only</p>
                </div>
                <div className="space-y-1">
                    <div className="flex justify-between"><span className="font-semibold">Subtotal:</span> <span>₹{subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="font-semibold">CGST @{halfGst}%:</span> <span>₹{cgstTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="font-semibold">SGST @{halfGst}%:</span> <span>₹{sgstTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between border-t border-black mt-1 pt-1 font-bold text-base"><span >Grand Total:</span> <span>₹{invoice.grandTotal.toFixed(2)}</span></div>
                </div>
            </section>

            <footer className="border-t-2 border-black pt-2 mt-4 text-xs">
                <p className="font-bold mb-1">Terms & Conditions:</p>
                <ol className="list-decimal list-inside space-y-1">
                    <li>Goods once sold will not be taken back or exchanged.</li>
                    <li>All disputes are subject to City jurisdiction only.</li>
                    <li>This is a computer-generated invoice.</li>
                </ol>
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

export default SaleInvoiceTemplate;
