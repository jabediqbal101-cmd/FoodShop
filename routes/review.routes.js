const express = require("express");

const {
  createReview,
  getReviews,getProductReviews,updateReview,
  deleteReview
} = require("../controllers/review.controller");

const router = express.Router();

router.post("/", createReview);

router.get("/", getReviews);
router.get("/product/:productId", getProductReviews);

router.put("/:id", updateReview);

router.delete("/:id", deleteReview);

module.exports = router;