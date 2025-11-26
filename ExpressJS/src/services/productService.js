const Product = require("../models/product");
const esClient = require("../elasticsearch/esClient");

// Tạo sản phẩm
const createProductService = async (data) => {
    try {
        const exist = await Product.findOne({ name: data.name });
        if (exist) {
            return {
                EC: 1,
                EM: "Sản phẩm đã tồn tại!"
            }
        }

        const result = await Product.create(data);

        return {
            EC: 0,
            EM: "Tạo sản phẩm thành công",
            data: result
        };

    } catch (error) {
        console.log(error);
        return { EC: -1, EM: "Lỗi hệ thống" };
    }
};


// Lấy danh sách sản phẩm (lazy loading + filter + sort + pagination)
const getProductsService = async (query) => {
    try {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 6;
        const skip = (page - 1) * limit;

        // ==== FILTER ====
        let filterQuery = {};

        if (query.category) filterQuery.category = query.category;

        if (query.keyword) {
            filterQuery.name = { $regex: query.keyword, $options: "i" };
        }

        // ==== SORT ====
        let sortQuery = {};
        if (query.sort) {
            const order = query.order === "asc" ? 1 : -1;
            sortQuery[query.sort] = order;
        }

        // ==== QUERY DATABASE ====
        const products = await Product
            .find(filterQuery)
            .sort(sortQuery)
            .skip(skip)
            .limit(limit);

        const total = await Product.countDocuments(filterQuery);

        return {
            EC: 0,
            data: products,
            pagination: {
                currentPage: page,
                limit: limit,
                totalItems: total,
                totalPages: Math.ceil(total / limit)
            }
        };

    } catch (error) {
        console.log(error);
        return { EC: -1, EM: "Lỗi hệ thống" };
    }
};


// Lấy sản phẩm theo ID
const getProductByIdService = async (id) => {
    try {
        const result = await Product.findById(id);
        if (!result) {
            return {
                EC: 1,
                EM: "Không tìm thấy sản phẩm"
            };
        }

        return { EC: 0, data: result };

    } catch (error) {
        console.log(error);
        return { EC: -1, EM: "Lỗi hệ thống" };
    }
};


// Cập nhật sản phẩm
const updateProductService = async (id, data) => {
    try {
        const updated = await Product.findByIdAndUpdate(id, data, { new: true });
        if (!updated) {
            return {
                EC: 1,
                EM: "Không tìm thấy sản phẩm để cập nhật"
            };
        }

        return {
            EC: 0,
            EM: "Cập nhật thành công",
            data: updated
        };

    } catch (error) {
        console.log(error);
        return { EC: -1, EM: "Lỗi hệ thống" };
    }
};


// Xóa sản phẩm
const deleteProductService = async (id) => {
    try {
        const result = await Product.findByIdAndDelete(id);
        if (!result) {
            return {
                EC: 1,
                EM: "Không tìm thấy sản phẩm để xóa"
            };
        }

        return {
            EC: 0,
            EM: "Xóa sản phẩm thành công"
        }

    } catch (error) {
        console.log(error);
        return { EC: -1, EM: "Lỗi hệ thống" };
    }
};

const searchProductService = async ({ keyword, category, minPrice, maxPrice }) => {
    try {
        let mustQuery = [];
        let filterQuery = [];

        // 🔍 Nếu có keyword -> dùng multi_match
        if (keyword && keyword.trim() !== "") {
            mustQuery.push({
                multi_match: {
                    query: keyword,
                    fields: ["name^2", "description", "category"],
                    fuzziness: "AUTO"
                }
            });
        }

        // 🏷 Lọc theo danh mục
        if (category && category.trim() !== "") {
            filterQuery.push({
                term: {
                    category: category.toLowerCase()
                }
            });
        }

        // 💰 Lọc theo giá
        if (minPrice || maxPrice) {
            let range = {};
            if (minPrice) range.gte = Number(minPrice);
            if (maxPrice) range.lte = Number(maxPrice);

            filterQuery.push({
                range: { price: range }
            });
        }

        const result = await esClient.search({
            index: "products",
            query: {
                bool: {
                    must: mustQuery,
                    filter: filterQuery
                }
            }
        });

        return {
            EC: 0,
            data: result.hits.hits.map(hit => ({
                id: hit._id,
                ...hit._source
            }))
        };

    } catch (err) {
        console.error("Search error:", err);
        return { EC: -1, EM: "Search lỗi" };
    }
};
module.exports = {
    createProductService,
    getProductsService,
    getProductByIdService,
    updateProductService,
    deleteProductService,
    searchProductService
};
