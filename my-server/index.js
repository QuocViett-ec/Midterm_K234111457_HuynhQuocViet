const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = 3000;

// ── Middleware ──────────────────────────────────────────
app.use(morgan("dev"));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── MongoDB Connection ──────────────────────────────────
const mongoUri = "mongodb://127.0.0.1:27017";
const client = new MongoClient(mongoUri);

let db;
let Products, Categories, Employees, Customers, Orders, OrderDetails;

async function connectDB() {
  try {
    await client.connect();
    db = client.db("PandaStore");
    Products = db.collection("Product");
    Categories = db.collection("Category");
    Employees = db.collection("Employee");
    Customers = db.collection("Customer");
    Orders = db.collection("Order");
    OrderDetails = db.collection("OrderDetails");
    console.log(" Connected to MongoDB  →  PandaStore");
  } catch (err) {
    console.error(" MongoDB connection error:", err);
    process.exit(1);
  }
}
connectDB();

// ══════════════════════════════════════════════════════════
// PRODUCTS  –  CRUD  (Q2 POST / Q3 GET / Q4 PUT / Q5 DELETE)
// ══════════════════════════════════════════════════════════

// Q3 – GET ALL
app.get("/api/products", async (req, res) => {
  try {
    const list = await Products.find({}).toArray();
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: "Lỗi lấy sản phẩm", error: e });
  }
});

// Q3 – GET ONE
app.get("/api/products/:id", async (req, res) => {
  try {
    const item = await Products.findOne({ _id: new ObjectId(req.params.id) });
    if (!item)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    res.json(item);
  } catch (e) {
    res.status(500).json({ message: "Lỗi", error: e });
  }
});

// Q2 – POST (Create)
app.post("/api/products", async (req, res) => {
  try {
    const { ProductName, Price, Model, MadeBy, Image, CategoryId } = req.body;
    if (!ProductName || Price === undefined) {
      return res.status(400).json({ message: "Thiếu ProductName hoặc Price!" });
    }
    const doc = {
      ProductName,
      Price: Number(Price),
      Model,
      MadeBy,
      Image: Image || "",
      CategoryId: CategoryId || "",
    };
    const result = await Products.insertOne(doc);
    res
      .status(201)
      .json({
        message: "Thêm sản phẩm thành công!",
        insertedId: result.insertedId,
      });
  } catch (e) {
    res.status(500).json({ message: "Lỗi thêm sản phẩm", error: e });
  }
});

// Q4 – PUT (Update)
app.put("/api/products/:id", async (req, res) => {
  try {
    const { ProductName, Price, Model, MadeBy, Image, CategoryId } = req.body;
    const update = {
      $set: {
        ProductName,
        Price: Number(Price),
        Model,
        MadeBy,
        Image,
        CategoryId,
      },
    };
    const result = await Products.updateOne(
      { _id: new ObjectId(req.params.id) },
      update,
    );
    if (result.matchedCount === 0)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    res.json({ message: "Cập nhật thành công!" });
  } catch (e) {
    res.status(500).json({ message: "Lỗi cập nhật", error: e });
  }
});

// Q5 – DELETE
app.delete("/api/products/:id", async (req, res) => {
  try {
    const result = await Products.deleteOne({
      _id: new ObjectId(req.params.id),
    });
    if (result.deletedCount === 0)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    res.json({ message: "Xóa sản phẩm thành công!" });
  } catch (e) {
    res.status(500).json({ message: "Lỗi xóa", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// CATEGORIES
// ══════════════════════════════════════════════════════════
app.get("/api/categories", async (req, res) => {
  try {
    res.json(await Categories.find({}).toArray());
  } catch (e) {
    res.status(500).json({ message: "Lỗi", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// AUTH  –  Login (Q9, Q13)
// ══════════════════════════════════════════════════════════
app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    // Tìm trong Employee trước, sau đó Customer
    let user = await Employees.findOne({
      Username: username,
      Password: password,
    });
    let role = "employee";
    if (!user) {
      user = await Customers.findOne({
        Username: username,
        Password: password,
      });
      role = "customer";
    }
    if (!user)
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu!" });
    res.json({
      message: "Đăng nhập thành công!",
      user: {
        _id: user._id,
        FullName: user.FullName,
        Username: user.Username,
        role,
      },
    });
  } catch (e) {
    res.status(500).json({ message: "Lỗi đăng nhập", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// ORDERS  –  Cart (Q9, Q10)
// ══════════════════════════════════════════════════════════

// Lấy giỏ hàng (đơn pending) của 1 customer
app.get("/api/orders/customer/:customerId", async (req, res) => {
  try {
    const orders = await Orders.find({
      CustomerId: req.params.customerId,
    }).toArray();
    // Lấy kèm chi tiết từng đơn
    const result = await Promise.all(
      orders.map(async (order) => {
        const details = await OrderDetails.find({
          OrderId: order._id.toString(),
        }).toArray();
        // Gắn thêm thông tin sản phẩm
        const detailsWithProduct = await Promise.all(
          details.map(async (d) => {
            const product = await Products.findOne({
              _id: new ObjectId(d.ProductId),
            });
            return { ...d, product };
          }),
        );
        return { ...order, details: detailsWithProduct };
      }),
    );
    res.json(result);
  } catch (e) {
    res.status(500).json({ message: "Lỗi lấy đơn hàng", error: e });
  }
});

// Tạo đơn hàng mới / thêm sản phẩm vào giỏ
app.post("/api/orders", async (req, res) => {
  try {
    const { CustomerId, items, Status } = req.body;
    // items = [{ ProductId, Quantity, UnitPrice }]
    // Status: 'paid' khi khách bấm Thanh Toán; 'pending' nếu không truyền
    const totalAmount = items.reduce(
      (sum, i) => sum + i.Quantity * i.UnitPrice,
      0,
    );
    const order = {
      CustomerId,
      Status: Status || "pending",
      CreatedAt: new Date(),
      TotalAmount: totalAmount,
    };
    const orderResult = await Orders.insertOne(order);
    const orderId = orderResult.insertedId.toString();
    const detailDocs = items.map((i) => ({
      OrderId: orderId,
      ProductId: i.ProductId,
      Quantity: i.Quantity,
      UnitPrice: i.UnitPrice,
    }));
    await OrderDetails.insertMany(detailDocs);
    res.status(201).json({ message: "Tạo đơn hàng thành công!", orderId });
  } catch (e) {
    res.status(500).json({ message: "Lỗi tạo đơn", error: e });
  }
});

// Cập nhật trạng thái đơn hàng (pending → paid)  Q10
app.put("/api/orders/:id", async (req, res) => {
  try {
    const { Status, TotalAmount } = req.body;
    await Orders.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { Status, TotalAmount } },
    );
    res.json({ message: "Cập nhật đơn hàng thành công!" });
  } catch (e) {
    res.status(500).json({ message: "Lỗi cập nhật đơn", error: e });
  }
});

// Xóa chi tiết đơn hàng (xóa sản phẩm khỏi giỏ)
app.delete("/api/order-details/:id", async (req, res) => {
  try {
    await OrderDetails.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ message: "Đã xóa sản phẩm khỏi giỏ!" });
  } catch (e) {
    res.status(500).json({ message: "Lỗi xóa", error: e });
  }
});

// Cập nhật số lượng 1 chi tiết đơn
app.put("/api/order-details/:id", async (req, res) => {
  try {
    const { Quantity } = req.body;
    await OrderDetails.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { Quantity: Number(Quantity) } },
    );
    res.json({ message: "Cập nhật số lượng thành công!" });
  } catch (e) {
    res.status(500).json({ message: "Lỗi", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// REVENUE STATISTICS  (Q11 – chỉ Employee)
// ══════════════════════════════════════════════════════════
app.get("/api/revenue", async (req, res) => {
  try {
    const paidOrders = await Orders.find({ Status: "paid" }).toArray();
    const total = paidOrders.reduce((sum, o) => sum + (o.TotalAmount || 0), 0);
    const count = paidOrders.length;
    // Nhóm theo năm
    const byYear = {};
    paidOrders.forEach((o) => {
      const yr = new Date(o.CreatedAt).getFullYear();
      byYear[yr] = (byYear[yr] || 0) + (o.TotalAmount || 0);
    });
    res.json({ totalRevenue: total, totalOrders: count, byYear });
  } catch (e) {
    res.status(500).json({ message: "Lỗi thống kê", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// VIP CUSTOMERS  (Q12 – chỉ Employee)
// ══════════════════════════════════════════════════════════
app.get("/api/customers/vip", async (req, res) => {
  try {
    const topN = parseInt(req.query.n) || 5;
    // Tổng tiền đã thanh toán của từng customer
    const paidOrders = await Orders.find({ Status: "paid" }).toArray();
    const spending = {};
    paidOrders.forEach((o) => {
      spending[o.CustomerId] =
        (spending[o.CustomerId] || 0) + (o.TotalAmount || 0);
    });
    // Sắp xếp và lấy top N
    const sorted = Object.entries(spending)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN);
    const result = await Promise.all(
      sorted.map(async ([id, total]) => {
        let customer = null;
        try {
          customer = await Customers.findOne({ _id: new ObjectId(id) });
        } catch (_) {}
        return { customer, totalSpent: total };
      }),
    );
    res.json(result);
  } catch (e) {
    res.status(500).json({ message: "Lỗi lấy VIP", error: e });
  }
});

// ══════════════════════════════════════════════════════════
// HEALTH CHECK
// ══════════════════════════════════════════════════════════
app.get("/", (req, res) => {
  res.send(" Panda Store Backend – port 3000 – OK!");
});

app.listen(port, () => {
  console.log(` Server running at http://localhost:${port}`);
});
