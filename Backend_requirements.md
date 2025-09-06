# Backend Requirements for Abipravi ERP

This document outlines the backend API requirements for the Abipravi ERP application. The backend should be a RESTful API that handles data storage, business logic, and authentication.

## Table of Contents
1.  [Authentication](#authentication)
2.  [Data Models (Schemas)](#data-models-schemas)
3.  [API Endpoints](#api-endpoints)
    -   [Users](#users)
    -   [Customers](#customers)
    -   [Suppliers](#suppliers)
    -   [Products](#products)
    -   [Sales](#sales)
    -   [Purchases](#purchases)
    -   [Services](#services)
    -   [Payments](#payments)
    -   [Payment Methods](#payment-methods)
    -   [Expenses](#expenses)
    -   [Expense Categories](#expense-categories)
4.  [Core Business Logic](#core-business-logic)

---

## 1. Authentication

The API must be secured. All endpoints, except for login, should require a valid authentication token. JWT (JSON Web Tokens) is the recommended approach.

-   **Endpoint:** `POST /api/auth/login`
-   **Request Body:**
    ```json
    {
      "email": "user@example.com",
      "password": "password123"
    }
    ```
-   **Success Response (200):**
    ```json
    {
      "token": "your.jwt.token",
      "user": {
        "id": "user-1",
        "name": "Admin User",
        "email": "admin@example.com",
        "role": "Admin",
        "avatarUrl": "..."
      }
    }
    ```
-   **Error Response (401):**
    ```json
    { "message": "Invalid credentials" }
    ```

---

## 2. Data Models (Schemas)

The following schemas define the structure for each resource in the database.

<details>
<summary><strong>User Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "role": "string (Enum: 'Admin', 'Sales', 'Mechanic')",
  "avatarUrl": "string (URL)"
}
```
</details>

<details>
<summary><strong>Customer Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string",
  "phone": "string",
  "email": "string",
  "address": "string",
  "gstin": "string",
  "pan": "string",
  "folioNumber": "string (unique)",
  "openingBalance": "number",
  "balance": "number (calculated)"
}
```
</details>

<details>
<summary><strong>Supplier Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string",
  "phone": "string",
  "email": "string",
  "address": "string",
  "gstin": "string",
  "pan": "string",
  "folioNumber": "string (unique)",
  "openingBalance": "number",
  "balance": "number (calculated)"
}
```
</details>

<details>
<summary><strong>Product Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string",
  "category": "string (Enum: 'Bike', 'Spare Part', 'Accessory')",
  "stock": "number",
  "reorderLevel": "number",
  "brand": "string",
  "hsnSacCode": "string",
  "mrp": "number",
  "purchasePrice": "number",
  "sellingPrice": "number",
  "cgst": "number",
  "sgst": "number",
  "supplierId": "string (ForeignKey -> Supplier)",
  "chassisNumber": "string (optional)",
  "engineNumber": "string (optional)",
  "color": "string (optional)"
}
```
</details>

<details>
<summary><strong>SaleInvoice Schema</strong></summary>

```json
{
  "id": "string (e.g., SALE-001)",
  "date": "string (ISO 8601)",
  "customerId": "string (ForeignKey -> Customer)",
  "items": [
    {
      "productId": "string (ForeignKey -> Product)",
      "quantity": "number",
      "rate": "number",
      "gst": "number"
    }
  ],
  "paymentDetails": [
    {
      "methodId": "string (ForeignKey -> PaymentMethod)",
      "amount": "number"
    }
  ],
  "subtotal": "number (calculated)",
  "gstTotal": "number (calculated)",
  "grandTotal": "number (calculated)",
  "balance": "number (calculated)",
  "status": "string (Enum: 'Paid', 'Partial', 'Unpaid')"
}
```
</details>

<details>
<summary><strong>Purchase Schema</strong></summary>

```json
{
  "id": "string (e.g., PUR-001)",
  "date": "string (ISO 8601)",
  "supplierId": "string (ForeignKey -> Supplier)",
  "items": [
    {
      "productId": "string (ForeignKey -> Product)",
      "quantity": "number",
      "rate": "number",
      "gst": "number"
    }
  ],
  "paymentDetails": [
    {
      "methodId": "string (ForeignKey -> PaymentMethod)",
      "amount": "number"
    }
  ],
  "subtotal": "number (calculated)",
  "gstTotal": "number (calculated)",
  "grandTotal": "number (calculated)",
  "balance": "number (calculated)",
  "status": "string (Enum: 'Paid', 'Partial', 'Unpaid')"
}
```
</details>

<details>
<summary><strong>ServiceJob Schema</strong></summary>

```json
{
  "id": "string (e.g., SRV-001)",
  "date": "string (ISO 8601)",
  "jobNo": "string (unique)",
  "customerName": "string",
  "vehicleModel": "string",
  "vehicleKM": "number",
  "serviceType": "string (Enum: 'Free', 'Paid')",
  "partsUsed": [
    {
      "productId": "string (ForeignKey -> Product)",
      "quantity": "number",
      "rate": "number",
      "gst": "number"
    }
  ],
  "serviceCharges": [
    {
      "name": "string",
      "rate": "number",
      "gst": "number"
    }
  ],
  "mechanic": "string",
  "grandTotal": "number (calculated)",
  "status": "string (Enum: 'Completed', 'In Progress', 'Pending')"
}
```
</details>

<details>
<summary><strong>Payment Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "date": "string (ISO 8601)",
  "type": "string (Enum: 'Customer', 'Supplier')",
  "partyName": "string",
  "amount": "number",
  "mode": "string",
  "reference": "string (optional)"
}
```
</details>

<details>
<summary><strong>PaymentMethod Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string (unique)",
  "balance": "number"
}
```
</details>

<details>
<summary><strong>Expense Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "date": "string (ISO 8601)",
  "categoryId": "string (ForeignKey -> ExpenseCategory)",
  "description": "string",
  "amount": "number",
  "paymentMethod": "string"
}
```
</details>

<details>
<summary><strong>ExpenseCategory Schema</strong></summary>

```json
{
  "id": "string (UUID)",
  "name": "string (unique)"
}
```
</details>

---

## 3. API Endpoints

All endpoints should be prefixed with `/api`. Standard RESTful conventions should be used.

### Users
-   `GET /users`: List all users (Admin only).
-   `POST /users`: Create a new user (Admin only).
-   `PUT /users/:id`: Update a user (Admin only).
-   `DELETE /users/:id`: Delete a user (Admin only).
-   `POST /users/delete-many`: Bulk delete users (Admin only).
    -   **Request Body:** `{ "ids": ["id1", "id2"] }`

### Customers
-   `GET /customers`: List all customers.
-   `POST /customers`: Create a new customer.
-   `PUT /customers/:id`: Update a customer.
-   `DELETE /customers/:id`: Delete a customer.
-   `POST /customers/delete-many`: Bulk delete customers.

### Suppliers
-   `GET /suppliers`: List all suppliers.
-   `POST /suppliers`: Create a new supplier.
-   `PUT /suppliers/:id`: Update a supplier.
-   `DELETE /suppliers/:id`: Delete a supplier.
-   `POST /suppliers/delete-many`: Bulk delete suppliers.

### Products
-   `GET /products`: List all products.
-   `POST /products`: Create a new product.
-   `PUT /products/:id`: Update a product.
-   `DELETE /products/:id`: Delete a product.
-   `POST /products/delete-many`: Bulk delete products.

### Sales
-   `GET /sales`: List all sales invoices.
-   `POST /sales`: Create a new sales invoice. **(See Business Logic)**
-   `PUT /sales/:id`: Update a sales invoice. **(See Business Logic)**
-   `DELETE /sales/:id`: Delete a sales invoice. **(See Business Logic)**
-   `POST /sales/delete-many`: Bulk delete sales invoices.

### Purchases
-   `GET /purchases`: List all purchases.
-   `POST /purchases`: Create a new purchase. **(See Business Logic)**
-   `PUT /purchases/:id`: Update a purchase. **(See Business Logic)**
-   `DELETE /purchases/:id`: Delete a purchase. **(See Business Logic)**
-   `POST /purchases/delete-many`: Bulk delete purchases.

### Services
-   `GET /services`: List all service jobs.
-   `POST /services`: Create a new service job. **(See Business Logic)**
-   `PUT /services/:id`: Update a service job. **(See Business Logic)**
-   `DELETE /services/:id`: Delete a service job. **(See Business Logic)**
-   `POST /services/delete-many`: Bulk delete service jobs.

### Payments
-   `GET /payments`: List all payments.
-   `POST /payments`: Create a new payment. **(See Business Logic)**
-   `PUT /payments/:id`: Update a payment. **(See Business Logic)**
-   `DELETE /payments/:id`: Delete a payment. **(See Business Logic)**
-   `POST /payments/delete-many`: Bulk delete payments.

### Payment Methods
-   `GET /payment-methods`: List all payment methods.
-   `POST /payment-methods`: Create a new payment method.
-   `PUT /payment-methods/:id`: Update a payment method.
-   `DELETE /payment-methods/:id`: Delete a payment method.

### Expenses
-   `GET /expenses`: List all expenses.
-   `POST /expenses`: Create a new expense. **(See Business Logic)**
-   `PUT /expenses/:id`: Update an expense. **(See Business Logic)**
-   `DELETE /expenses/:id`: Delete an expense. **(See Business Logic)**
-   `POST /expenses/delete-many`: Bulk delete expenses.

### Expense Categories
-   `GET /expense-categories`: List all expense categories.

---

## 4. Core Business Logic

The backend must handle all calculations and data integrity checks. Operations should be transactional to prevent data corruption.

#### On `POST /sales` (Create Sale):
1.  Calculate `subtotal`, `gstTotal`, `grandTotal`, `balance`, and `status`.
2.  For each item in `items`, decrement the `stock` in the corresponding `Product` record.
3.  Update the `Customer.balance`: `balance += grandTotal`.
4.  For each payment in `paymentDetails`:
    -   Update `Customer.balance`: `balance -= payment.amount`.
    -   Update `PaymentMethod.balance`: `balance += payment.amount`.
5.  Create corresponding `Payment` records for each entry in `paymentDetails`.

#### On `PUT /sales/:id` (Update Sale):
1.  **Revert** all financial and inventory effects of the original sale (increment stock, revert balances).
2.  **Apply** the new effects as described in "Create Sale".

#### On `DELETE /sales/:id` (Delete Sale):
1.  **Revert** all financial and inventory effects of the sale.

#### On `POST /purchases` (Create Purchase):
1.  Calculate totals and status.
2.  For each item in `items`, increment `Product.stock`.
3.  Update the `Supplier.balance`: `balance += grandTotal`.
4.  For each payment in `paymentDetails`:
    -   Update `Supplier.balance`: `balance -= payment.amount`.
    -   Update `PaymentMethod.balance`: `balance -= payment.amount`.
5.  Create corresponding `Payment` records.
6.  If the purchase rate or selling price for a product is different, the `Product` record should be updated.

#### On `PUT /purchases/:id` and `DELETE /purchases/:id`:
-   Similar to Sales, revert the original transaction's effects and apply the new ones if it's an update.

#### On `POST /services` (Create Service):
1.  Calculate `grandTotal`.
2.  For each item in `partsUsed`, decrement `Product.stock`.
3.  If `status` is `Completed`, update `Customer.balance`: `balance += grandTotal`.

#### On `PUT /services/:id` and `DELETE /services/:id`:
-   Similar to Sales, revert the original transaction's effects and apply new ones. The customer balance should only be affected if the status was/is `Completed`.

#### On `POST /payments` (Create Direct Payment):
1.  If `type` is `Customer`, decrement `Customer.balance` and increment `PaymentMethod.balance`.
2.  If `type` is `Supplier`, decrement `Supplier.balance` and decrement `PaymentMethod.balance`.

#### On `PUT /payments/:id` and `DELETE /payments/:id`:
-   Revert the original payment's effects and apply new ones if it's an update.

#### On `POST /expenses` (Create Expense):
1.  Decrement the balance of the specified `PaymentMethod`.

#### On `PUT /expenses/:id` and `DELETE /expenses/:id`:
-   Revert the original expense's effects and apply new ones if it's an update.
```