const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {
    const { Customers, SalesOrders } = this.entities;

    // ─────────────────────────────────────────────
    // GET /Orders（注文照会）
    // ─────────────────────────────────────────────
    this.on('Orders', async (req) => {
        const { orderDate, customer } = req.data;

        // 日付フォーマット検証
        if (orderDate && !/^\d{4}-\d{2}-\d{2}$/.test(orderDate)) {
            return req.error(400, '日付は YYYY-MM-DD 形式で指定してください');
        }

        const db = await cds.connect.to('db');

        // Association traversal でカスタマー名を取得
        let q = SELECT.from('my.officestore.SalesOrders').columns([
            { ref: ['ID'],            as: 'orderID' },
            { ref: ['orderDate'] },
            { ref: ['status'] },
            { ref: ['remarks'] },
            { ref: ['customer_ID'],   as: 'customerID' },
            { ref: ['customer', 'name'], as: 'customerName' }
        ]);

        if (orderDate) q.where({ orderDate });

        let orders = await db.run(q);

        // 顧客名フィルタ（部分一致）
        if (customer) {
            orders = orders.filter(o => o.customerName && o.customerName.includes(customer));
        }

        // 明細件数を付与
        for (const o of orders) {
            const cnt = await db.run(
                SELECT.one.from('my.officestore.SalesOrderItems')
                    .columns('count(*) as cnt')
                    .where({ order_ID: o.orderID })
            );
            o.itemCount = parseInt(cnt?.cnt ?? 0);
        }

        return orders;
    });

    // ─────────────────────────────────────────────
    // POST /Customers（顧客登録）
    // ─────────────────────────────────────────────
    this.before('CREATE', Customers, async (req) => {
        const data = req.data;

        // 顧客名必須
        if (!data.name) {
            return req.error(400, '顧客名は必須です');
        }

        const db = await cds.connect.to('db');

        // 重複チェック（同名顧客）
        const existing = await db.run(
            SELECT.one.from('my.officestore.Customers').where({ name: data.name })
        );
        if (existing) {
            return req.error(409, `顧客名「${data.name}」はすでに登録されています`);
        }

        // ID 自動採番（最大ID + 1、初回は 1001）
        const max = await db.run(
            SELECT.one.from('my.officestore.Customers').columns('max(ID) as maxID')
        );
        data.ID = max?.maxID ? max.maxID + 1 : 1001;

        // 登録日時・登録者
        data.createdAt  = new Date().toISOString();
        data.createdBy  = req.user?.id ?? 'system';
        data.modifiedAt = data.createdAt;
        data.modifiedBy = data.createdBy;
    });

    // ─────────────────────────────────────────────
    // POST /SalesOrders（伝票作成）
    // ─────────────────────────────────────────────
    this.before('CREATE', SalesOrders, async (req) => {
        const data = req.data;

        // 必須チェック
        if (!data.customer_ID) return req.error(400, '顧客IDは必須です');
        if (!data.orderDate)   return req.error(400, '注文日は必須です');
        if (!data.items || data.items.length === 0) return req.error(400, '明細は1件以上必須です');

        const db = await cds.connect.to('db');

        // 顧客存在チェック
        const customer = await db.run(
            SELECT.one.from('my.officestore.Customers').where({ ID: data.customer_ID })
        );
        if (!customer) return req.error(404, `顧客ID ${data.customer_ID} は存在しません`);

        // 商品存在チェック
        for (const item of data.items) {
            if (!item.product_ID) return req.error(400, '明細の商品IDは必須です');
            const product = await db.run(
                SELECT.one.from('my.officestore.Products').where({ ID: item.product_ID })
            );
            if (!product) return req.error(404, `商品ID ${item.product_ID} は存在しません`);
        }

        // 同一顧客・同一日付の重複チェック
        const duplicate = await db.run(
            SELECT.one.from('my.officestore.SalesOrders').where({
                customer_ID: data.customer_ID,
                orderDate:   data.orderDate
            })
        );
        if (duplicate) {
            return req.error(409, `顧客ID ${data.customer_ID} の ${data.orderDate} 付け受注はすでに存在します`);
        }

        // 受注ID 採番（最大ID + 1、初回は 3001）
        const maxOrder = await db.run(
            SELECT.one.from('my.officestore.SalesOrders').columns('max(ID) as maxID')
        );
        data.ID = maxOrder?.maxID ? maxOrder.maxID + 1 : 3001;

        // ステータス初期値
        data.status = 'draft';

        // 登録日時
        const now = new Date().toISOString();
        const actor = req.user?.id ?? 'system';
        data.createdAt  = now;
        data.createdBy  = actor;
        data.modifiedAt = now;
        data.modifiedBy = actor;

        // 明細ID 採番 + 日時設定
        const maxItem = await db.run(
            SELECT.one.from('my.officestore.SalesOrderItems').columns('max(ID) as maxID')
        );
        let nextItemID = maxItem?.maxID ? maxItem.maxID + 1 : 4001;
        for (const item of data.items) {
            item.ID        = nextItemID++;
            item.order_ID  = data.ID;
            item.createdAt  = now;
            item.createdBy  = actor;
            item.modifiedAt = now;
            item.modifiedBy = actor;
        }
    });
});
