const express = require("express");
const router = express.Router();

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    searchProduct
} = require("../controllers/productController");

const auth = require("../middleware/auth");
const { allowRoles } = require("../middleware/roles");

const { validate } = require("express-validation");
const { createProductValidation, updateProductValidation } = require("../validations/productValidation");


// =============================
// APPLY AUTH FOR ALL PRODUCT ROUTES
// =============================
router.use(auth);

// =============================
// USER PERMISSION
// =============================
router.get("/", allowRoles("User", "Admin", "Staff"), getProducts);


router.get("/search",allowRoles("User", "Admin", "Staff"), searchProduct);

router.get("/:id", allowRoles("User", "Admin", "Staff"), getProductById);

// =============================
// ADMIN + STAFF PERMISSION
// =============================
router.post(
    "/",
    allowRoles("Admin", "Staff"),
    validate(createProductValidation),
    createProduct
);

router.put(
    "/:id",
    allowRoles("Admin", "Staff"),
    validate(updateProductValidation),
    updateProduct
);

router.delete(
    "/:id",
    allowRoles("Admin", "Staff"),
    deleteProduct
);


module.exports = router;
