

import React from 'react';

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
}

// FIX: Extend `TableHeadProps` to include standard `th` attributes like `onClick`.
// This resolves TypeScript errors in various pages where `TableHead` was used for sortable columns.
interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
  className?: string;
}

// FIX: Extend `TableCellProps` to include standard `td` attributes like `colSpan`.
// This resolves TypeScript errors in Customers.tsx and Suppliers.tsx.
interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ children, className = '' }) => {
  return (
    <div className="relative w-full overflow-auto">
      <table className={`w-full caption-bottom text-sm ${className}`}>{children}</table>
    </div>
  );
};

export const TableHeader: React.FC<TableHeaderProps> = ({ children, className = '' }) => {
  return <thead className={`[&_tr]:border-b ${className}`}>{children}</thead>;
};

export const TableBody: React.FC<TableBodyProps> = ({ children, className = '' }) => {
  return <tbody className={`[&_tr:last-child]:border-0 ${className}`}>{children}</tbody>;
};

export const TableRow: React.FC<TableRowProps> = ({ children, className = '' }) => {
  return <tr className={`border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted ${className}`}>{children}</tr>;
};

export const TableHead: React.FC<TableHeadProps> = ({ children, className = '', ...props }) => {
  return <th className={`h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 ${className}`} {...props}>{children}</th>;
};

export const TableCell: React.FC<TableCellProps> = ({ children, className = '', ...props }) => {
  return <td className={`p-4 align-middle [&:has([role=checkbox])]:pr-0 ${className}`} {...props}>{children}</td>;
};
