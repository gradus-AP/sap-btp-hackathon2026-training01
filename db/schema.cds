namespace my.officestore;

using { cuid, managed } from '@sap/cds/common';

entity Customers {
    key ID        : Integer;
        name      : String(100) not null;
        address   : String(200);
        phone     : String(20);
        email     : String(100);
        createdAt : DateTime;
        createdBy : String(100);
        modifiedAt: DateTime;
        modifiedBy: String(100);
        orders    : Composition of many SalesOrders on orders.customer = $self;
}

entity Products {
    key ID        : Integer;
        name      : String(100) not null;
        unitPrice : Decimal(10, 2);
        unit      : String(20);
        createdAt : DateTime;
        createdBy : String(100);
        modifiedAt: DateTime;
        modifiedBy: String(100);
}

entity SalesOrders {
    key ID        : Integer;
        customer  : Association to Customers;
        orderDate : Date not null;
        status    : String(20) default 'draft';
        remarks   : String(500);
        createdAt : DateTime;
        createdBy : String(100);
        modifiedAt: DateTime;
        modifiedBy: String(100);
        items     : Composition of many SalesOrderItems on items.order = $self;
}

entity SalesOrderItems {
    key ID       : Integer;
        order    : Association to SalesOrders;
        product  : Association to Products;
        quantity : Integer;
        createdAt : DateTime;
        createdBy : String(100);
        modifiedAt: DateTime;
        modifiedBy: String(100);
}
