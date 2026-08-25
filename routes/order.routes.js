const express = require("express");

const {
  createOrder,  getOrders,updateOrderStatus, getSingleOrder,cancelOrder, getTotalSales,getDeliveredSales,getOrderProducts,getBrandSalesReport
} = require("../controllers/order.controller");

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/stats/sales", getTotalSales);
router.put("/:id/status", updateOrderStatus);
router.get("/stats/delivered-sales", getDeliveredSales);



router.get("/stats/products", getOrderProducts);
router.get("/stats/brand-sales", getBrandSalesReport);
router.get("/:id", getSingleOrder);

router.put("/:id/cancel", cancelOrder);

module.exports = router;