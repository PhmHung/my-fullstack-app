import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("🌟 API Classic Models Analysis is running!");
});

// 1. NÂNG CẤP: Quản lý Khách hàng (Thêm Tìm kiếm & Phân trang)
app.get("/api/customers", async (req, res) => {
  try {
    const { search, page = "1", limit = "10" } = req.query;
    const pageNumber = parseInt(page as string);
    const limitNumber = parseInt(limit as string);

    const whereClause =
      search ?
        {
          OR: [
            { customerName: { contains: search as string } },
            { city: { contains: search as string } },
            { contactFirstName: { contains: search as string } },
          ],
        }
      : {};

    const [customers, total] = await Promise.all([
      prisma.customers.findMany({
        where: whereClause,
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
        orderBy: { customerName: "asc" },
      }),
      prisma.customers.count({ where: whereClause }),
    ]);

    res.json({
      data: customers,
      total,
      totalPages: Math.ceil(total / limitNumber),
    });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 2. NÂNG CẤP: Thống kê Dashboard (Đã sửa lỗi hiển thị Line Chart)
app.get("/api/dashboard/stats", async (req, res) => {
  try {
    const totalCustomers = await prisma.customers.count();
    const totalOrders = await prisma.orders.count();

    const revenueObj = await prisma.payments.aggregate({
      _sum: { amount: true },
    });
    const totalRevenue = Number(revenueObj._sum.amount) || 0;

    // Thống kê trạng thái đơn hàng
    const ordersByStatusRaw = await prisma.orders.groupBy({
      by: ["status"],
      _count: { orderNumber: true },
    });

    // ==================== SỬA Ở ĐÂY ====================
    // Lấy doanh thu theo tháng (6 tháng gần nhất)
    const monthlyRevenueRaw: any[] = await prisma.$queryRaw`
      SELECT 
        DATE_FORMAT(paymentDate, '%Y-%m') as month, 
        SUM(amount) as revenue
      FROM payments
      WHERE paymentDate IS NOT NULL
      GROUP BY DATE_FORMAT(paymentDate, '%Y-%m')   -- ← SỬA: không dùng alias trong GROUP BY
      ORDER BY month DESC
      LIMIT 6
    `;

    // XỬ LÝ DỮ LIỆU CHO BIỂU ĐỒ (giữ nguyên logic cũ nhưng an toàn hơn)
    const monthlyRevenue = monthlyRevenueRaw
      .map((item: any) => {
        const month = item.month || item.MONTH || "";
        const revenue = item.revenue || item.REVENUE || 0;

        return {
          month: month,
          revenue: Number(revenue),
        };
      })
      .filter((item) => item.month !== "")
      .reverse(); // tháng cũ → tháng mới (đúng thứ tự LineChart)

    res.json({
      totalCustomers,
      totalOrders,
      totalRevenue,
      ordersByStatus: ordersByStatusRaw.map((item) => ({
        name: item.status,
        value: item._count.orderNumber,
      })),
      monthlyRevenue,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 3. NÂNG CẤP: Pivot Data (Bổ sung Khách hàng & Thời gian chi tiết)
app.get("/api/dashboard/pivot-data", async (req, res) => {
  try {
    const data = await prisma.orderdetails.findMany({
      include: {
        orders: {
          include: { customers: true },
        },
        products: true,
      },
    });

    const formatted = data.map((o) => ({
      Customer: o.orders.customers.customerName,
      Country: o.orders.customers.country,
      City: o.orders.customers.city,
      Product: o.products.productName,
      Category: o.products.productLine,
      Status: o.orders.status,
      Year: new Date(o.orders.orderDate).getFullYear(),
      Month: new Date(o.orders.orderDate).toLocaleString("default", {
        month: "short",
      }),
      Quantity: o.quantityOrdered,
      Price: Number(o.priceEach),
      Total: Number(o.quantityOrdered) * Number(o.priceEach),
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// 4. GIỮ NGUYÊN: API Products (Đã tối ưu sẵn)
app.get("/api/products", async (req, res) => {
  try {
    const { search, productLine, page = "1", limit = "20" } = req.query;
    const whereClause: any = {};
    if (search) {
      whereClause.OR = [
        { productName: { contains: search as string } },
        { productCode: { contains: search as string } },
      ];
    }
    if (productLine && productLine !== "All")
      whereClause.productLine = productLine;

    const pageNumber = parseInt(page as string);
    const limitNumber = parseInt(limit as string);

    const [products, totalCount] = await Promise.all([
      prisma.products.findMany({
        where: whereClause,
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber,
      }),
      prisma.products.count({ where: whereClause }),
    ]);

    res.json({
      data: products,
      totalPages: Math.ceil(totalCount / limitNumber),
    });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/product-lines", async (req, res) => {
  try {
    const lines = await prisma.productlines.findMany({
      select: { productLine: true },
    });
    res.json(lines.map((l) => l.productLine));
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const { status } = req.query; // hỗ trợ filter sau này

    const orders = await prisma.orders.findMany({
      where: status ? { status: status as string } : {},
      include: {
        customers: {
          select: { customerName: true },
        },
      },
      orderBy: { orderDate: "desc" },
    });

    res.json(orders); // trả về trực tiếp mảng để Orders.tsx dùng ngay
  } catch (error) {
    console.error("Orders API Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ==================== CHATBOT TRUY VẤN TỰ NHIÊN ====================
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message)
      return res.status(400).json({ response: "Vui lòng nhập câu hỏi!" });

    const lower = message.toLowerCase().trim();

    let responseText =
      "Xin lỗi, tôi chưa hiểu câu hỏi này.\n\nBạn có thể hỏi:\n• Tổng doanh thu\n• Số lượng khách hàng\n• Top 5 khách hàng mua nhiều nhất\n• Doanh thu theo tháng\n• Top 5 sản phẩm bán chạy\n• Đơn hàng gần đây\n• Trạng thái đơn hàng";

    let data: any = null;

    // 1. Tổng doanh thu
    if (
      lower.includes("doanh thu") ||
      lower.includes("revenue") ||
      lower.includes("tổng tiền")
    ) {
      const revenueObj = await prisma.payments.aggregate({
        _sum: { amount: true },
      });
      const total = Number(revenueObj._sum.amount) || 0;
      responseText = `💰 **Tổng doanh thu**: $${total.toLocaleString()}`;
      data = { totalRevenue: total };
    }

    // 2. Số lượng khách hàng
    else if (
      lower.includes("khách hàng") &&
      (lower.includes("bao nhiêu") ||
        lower.includes("số") ||
        lower.includes("count"))
    ) {
      const count = await prisma.customers.count();
      responseText = `👥 **Tổng khách hàng**: ${count} khách hàng`;
      data = { totalCustomers: count };
    }

    // 3. Số lượng đơn hàng
    else if (
      lower.includes("đơn hàng") &&
      (lower.includes("bao nhiêu") ||
        lower.includes("số") ||
        lower.includes("tổng"))
    ) {
      const count = await prisma.orders.count();
      responseText = `📦 **Tổng đơn hàng**: ${count} đơn hàng`;
      data = { totalOrders: count };
    }

    // 4. Trạng thái đơn hàng
    else if (lower.includes("trạng thái") && lower.includes("đơn hàng")) {
      const ordersByStatusRaw = await prisma.orders.groupBy({
        by: ["status"],
        _count: { orderNumber: true },
      });
      const list = ordersByStatusRaw
        .map((item) => `• ${item.status}: ${item._count.orderNumber} đơn`)
        .join("\n");
      responseText = `📊 **Trạng thái đơn hàng**:\n${list}`;
      data = { ordersByStatus: ordersByStatusRaw };
    }

    // 5. Doanh thu theo tháng (6 tháng gần nhất)
    else if (
      lower.includes("doanh thu theo tháng") ||
      lower.includes("monthly") ||
      lower.includes("xu hướng")
    ) {
      const allPayments = await prisma.payments.findMany({
        where: { paymentDate: { not: null } },
        select: { paymentDate: true, amount: true },
      });

      const monthlyMap = new Map<string, number>();
      allPayments.forEach((p) => {
        if (p.paymentDate) {
          const date = new Date(p.paymentDate);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          monthlyMap.set(key, (monthlyMap.get(key) || 0) + Number(p.amount));
        }
      });

      const monthlyList = Array.from(monthlyMap.entries())
        .map(([month, revenue]) => ({ month, revenue }))
        .sort((a, b) => b.month.localeCompare(a.month))
        .slice(0, 6)
        .reverse();

      const formatted = monthlyList
        .map((m) => `• ${m.month}: $${Number(m.revenue).toLocaleString()}`)
        .join("\n");
      responseText = `📈 **Doanh thu 6 tháng gần nhất**:\n${formatted}`;
      data = { monthlyRevenue: monthlyList };
    }

    // 6. Top 5 khách hàng mua nhiều nhất
    else if (lower.includes("top") && lower.includes("khách hàng")) {
      const topCustomers: any[] = await prisma.$queryRaw`
        SELECT 
          c.customerName,
          SUM(p.amount) as totalRevenue,
          COUNT(DISTINCT o.orderNumber) as totalOrders
        FROM customers c
        LEFT JOIN payments p ON c.customerNumber = p.customerNumber
        LEFT JOIN orders o ON c.customerNumber = o.customerNumber
        GROUP BY c.customerNumber, c.customerName
        ORDER BY totalRevenue DESC
        LIMIT 5
      `;
      const list = topCustomers
        .map(
          (c: any, i: number) =>
            `• ${i + 1}. ${c.customerName} — $${Number(c.totalRevenue).toLocaleString()} (${c.totalOrders} đơn)`,
        )
        .join("\n");
      responseText = `🏆 **Top 5 khách hàng mua nhiều nhất**:\n${list}`;
      data = { topCustomers };
    }

    // 7. Top 5 sản phẩm bán chạy
    else if (lower.includes("top") && lower.includes("sản phẩm")) {
      const topProducts: any[] = await prisma.$queryRaw`
        SELECT 
          p.productName,
          SUM(od.quantityOrdered) as totalQuantity,
          SUM(od.quantityOrdered * od.priceEach) as totalRevenue
        FROM products p
        JOIN orderdetails od ON p.productCode = od.productCode
        GROUP BY p.productCode, p.productName
        ORDER BY totalQuantity DESC
        LIMIT 5
      `;
      const list = topProducts
        .map(
          (p: any, i: number) =>
            `• ${i + 1}. ${p.productName} — ${p.totalQuantity} cái ($${Number(p.totalRevenue).toLocaleString()})`,
        )
        .join("\n");
      responseText = `🔥 **Top 5 sản phẩm bán chạy**:\n${list}`;
      data = { topProducts };
    }

    // 8. Đơn hàng gần đây
    else if (lower.includes("đơn hàng gần") || lower.includes("recent")) {
      const recentOrders = await prisma.orders.findMany({
        include: { customers: { select: { customerName: true } } },
        orderBy: { orderDate: "desc" },
        take: 5,
      });
      const list = recentOrders
        .map(
          (o: any) =>
            `• #${o.orderNumber} — ${o.customers?.customerName} — ${new Date(o.orderDate).toLocaleDateString()} — ${o.status}`,
        )
        .join("\n");
      responseText = `📋 **5 đơn hàng gần đây nhất**:\n${list}`;
      data = { recentOrders };
    }

    res.json({ response: responseText, data });
  } catch (error) {
    console.error("Chatbot Error:", error);
    res.status(500).json({ response: "Có lỗi khi xử lý. Vui lòng thử lại!" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server Classic Models running on port ${PORT}`);
});
