
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Payment, Purchase, SaleInvoice } from '../types';
import api from '../api';

const Reports: React.FC = () => {
  const [sales, setSales] = useState<SaleInvoice[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const [salesData, purchasesData, paymentsData] = await Promise.all([
        api.getSales(),
        api.getPurchases(),
        api.getPayments()
      ]);
      setSales(salesData);
      setPurchases(purchasesData);
      setPayments(paymentsData);
    };
    loadData();
  }, []);

  const gstInput = purchases.reduce((acc, p) => acc + p.gstTotal, 0);
  const gstOutput = sales.reduce((acc, s) => acc + s.gstTotal, 0);
  const netGst = gstOutput - gstInput;

  return (
    <div className="p-4 md:p-8 pt-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>GST Report</CardTitle>
          <CardDescription>Summary of GST Input vs. Output.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">Total GST Input (Purchases)</p>
                <p className="text-2xl font-bold text-green-600">₹{gstInput.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">Total GST Output (Sales)</p>
                <p className="text-2xl font-bold text-red-600">₹{gstOutput.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground">Net GST Payable</p>
                <p className={`text-2xl font-bold ${netGst >= 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                    ₹{netGst.toLocaleString()}
                </p>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Report</CardTitle>
          <CardDescription>List of all recent payment transactions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment: Payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.id}</TableCell>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell>{payment.type}</TableCell>
                  <TableCell>{payment.partyName}</TableCell>
                  <TableCell>{payment.mode}</TableCell>
                  <TableCell className="text-right">₹{payment.amount.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
