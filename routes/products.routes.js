const express = require("express");

const {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct, 
  getProductsByBrand,
  getBrandStats,
  getBrandProductStats,
  getTopBrands
  
} = require("../controllers/product.controller");

const router = express.Router();

router.post("/", createProduct);


router.get("/stats/brands", getProductsByBrand);

router.get("/stats/lg", getBrandStats);

router.get("/", getProducts);

router.get("/stats/brands", getBrandProductStats);

router.get("/stats/top-brands", getTopBrands);


router.put("/:id", updateProduct);

router.delete("/:id", deleteProduct);



module.exports = router;