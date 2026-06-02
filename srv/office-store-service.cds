using my.officestore as db from '../db/schema';

service OfficeStoreService {

    // 顧客CRUD（POST /Customers で登録）
    entity Customers as projection on db.Customers
        excluding { orders };

    // 商品（参照用）
    @readonly
    entity Products as projection on db.Products;

    // 受注ヘッダ＋明細（POST /SalesOrders で伝票作成、Deep Insert）
    entity SalesOrders as projection on db.SalesOrders {
        *,
        customer : redirected to Customers,
        items    : redirected to SalesOrderItems
    };

    entity SalesOrderItems as projection on db.SalesOrderItems {
        *,
        order   : redirected to SalesOrders,
        product : redirected to Products
    };

    // GET /Orders（注文照会：顧客名・注文日でフィルタ）
    function Orders(orderDate : Date, customer : String) returns array of {
        orderID   : Integer;
        orderDate : Date;
        status    : String;
        remarks   : String;
        customerID: Integer;
        customerName: String;
        itemCount : Integer;
    };
}
