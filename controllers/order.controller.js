const Order = require("../models/order.model");
const Product = require("../models/product.model");

const createOrder = async (req, res) => {
  try {
    const { userId, items } = req.body;

    let totalPrice = 0;

    for (const item of items) {

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${product.name}`
        });
      }

      totalPrice += product.price * item.quantity;
    }

    const order = await Order.create({
      userId,
      items,
      totalPrice
    });

    for (const item of items) {

      await Product.findByIdAndUpdate(
        item.productId,
        {
          $inc: {
            stock: -item.quantity
          }
        }
      );

    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};


// user/admin যেন orders দেখতে পারে,

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("items.productId", "name price brand");

    res.status(200).json({
      success: true,
      data: orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate("userId", "name email")
      .populate("items.productId", "name price brand");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (
      order.status === "shipped" ||
      order.status === "delivered" ||
      order.status === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled"
      });
    }

    order.status = "cancelled";

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const getTotalSales = async (req, res) => {
  try {

    const result = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalSales: {
            $sum: "$totalPrice"
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const getDeliveredSales = async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $match: {
          status: "delivered"
        }
      },
      {
        $group: {
          _id: null,
          totalSales: {
            $sum: "$totalPrice"
          },
          totalOrders: {
            $sum: 1
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getOrderProducts = async (req, res) => {
  try {

    const result = await Order.aggregate([
      {
        $unwind: "$items"
      },

      {
        $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product"
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const getBrandSalesReport = async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $match: {
          status: "delivered"
        }
      },

      {
        $unwind: "$items"
      },

      {
        $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product"
        }
      },

      {
        $unwind: "$product"
      },

      {
        $group: {
          _id: "$product.brand",

          totalQuantity: {
            $sum: "$items.quantity"
          },

          totalRevenue: {
            $sum: {
              $multiply: [
                "$product.price",
                "$items.quantity"
              ]
            }
          }
        }
      },

      {
        $sort: {
          totalRevenue: -1
        }
      },

      {
        $project: {
          _id: 0,
          brand: "$_id",
          totalQuantity: 1,
          totalRevenue: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  createOrder,
  getOrders,
    updateOrderStatus,
     getSingleOrder,
      cancelOrder,
       getTotalSales,
        getDeliveredSales,
        getOrderProducts,
        getBrandSalesReport
};