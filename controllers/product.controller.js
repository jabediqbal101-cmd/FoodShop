const Product = require("../models/product.model");

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      brand,
      stock,
      categoryId
    } = req.body;

    const product = await Product.create({
      name,
      price,
      brand,
      stock,
      categoryId
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET PRODUCTS + POPULATE CATEGORY
const getProducts = async (req, res) => {
  try {

  const {
      search,
      brand,
      categoryId,
      minPrice,
      maxPrice
    } = req.query;

  let filter = {}

  if(search){

    filter={
      $or:[

        {name:{$regrex:search , $option:"i"}},
        {brand:{$regrex: search,$option:"i"}}
      ]
    }
  }
    // Brand filter
    if (brand) {
      filter.brand = {
        $regex: brand,
        $options: "i"
      };
    }

    // Category filter
    if (categoryId) {
      filter.categoryId = categoryId;
    }

    // Minimum price
    if (minPrice) {
      filter.price = {
        ...filter.price,
        $gte: Number(minPrice)
      };
    }

    // Maximum price
    if (maxPrice) {
      filter.price = {
        ...filter.price,
        $lte: Number(maxPrice)
      };
    }



    // Pagination
    const skip = (Number(page) - 1) * Number(limit);




    const products = await Product.find(filter)
      .populate("categoryId");


      // Sorting
    if (sort) {
      query = query.sort(sort);
    }

    const product = await query
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getProductsByBrand = async (req, res) => {
  try {

    const result = await Product.aggregate([
      {
        $group: {
          _id: "$brand",
          totalProducts: {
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

const getBrandStats = async (req, res) => {
  try {

    const result = await Product.aggregate([
      {
        $match: {
          brand: "LG"
        }
      },

      {
        $group: {
          _id: "$brand",
          totalProducts: {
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

const getBrandProductStats = async (req, res) => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: "$brand",
          totalProducts: {
            $sum: 1
          }
        }
      },

      {
        $sort: {
          totalProducts: -1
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



const getTopBrands = async (req, res) => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: "$brand",
          totalProducts: {
            $sum: 1
          }
        }
      },

      {
        $sort: {
          totalProducts: -1
        }
      },

      {
        $limit: 3
      },

      {
        $project: {
          _id: 0,
          brand: "$_id",
          totalProducts: 1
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
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  getProductsByBrand,
  getBrandStats,
  getBrandProductStats,
  getTopBrands,


};