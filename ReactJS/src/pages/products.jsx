import React, { useEffect, useState, useCallback } from 'react';
import {
    List,
    Card,
    Spin,
    Empty,
    Pagination,
    Input,
    Select,
    Row,
    Col,
    Button
} from 'antd';

import { getProductsApi, searchProductsApi } from '../util/api';

const { Option } = Select;

const ProductsPage = () => {
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [error, setError] = useState(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(9);
    const [total, setTotal] = useState(0);

    const [keyword, setKeyword] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [searchFilters, setSearchFilters] = useState({
        keyword: "",
        category: "",
        minPrice: "",
        maxPrice: ""
    });

    // ================== FETCH PRODUCTS =====================
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);

            const filters = searchFilters;

            const params = {
                page,
                limit: pageSize,
                ...filters
            };

            const res =
                filters.keyword ||
                filters.category ||
                filters.minPrice ||
                filters.maxPrice
                    ? await searchProductsApi(params)
                    : await getProductsApi(params);

            if (res?.EC === 0) {
                setProducts(res.data || []);
                setTotal(res.total || res.data?.length || 0);
            }
        } catch (err) {
            console.error(err);
            setError("Không thể lấy dữ liệu");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, searchFilters]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Nút search
    const handleSearch = () => {
        setSearchFilters({
            keyword,
            category: "",
            minPrice: "",
            maxPrice: ""
        });
        setPage(1);
    };

    // Nút lọc
    const handleFilter = () => {
        setSearchFilters({
            keyword: "",
            category,
            minPrice,
            maxPrice
        });
        setPage(1);
    };

    const onPageChange = (p, size) => {
        setPage(p);
        setPageSize(size);
    };

    return (
        <div style={{ padding: 20 }}>
            <h2>Danh sách sản phẩm</h2>

            {/* =================== SEARCH + FILTER UI =================== */}
            <Card style={{ marginBottom: 20, padding: 15 }}>
                <Row gutter={[16, 16]}>
                    {/* SEARCH */}
                    <Col xs={24} md={8}>
                        <Input
                            placeholder="Tìm kiếm sản phẩm..."
                            allowClear
                            size="large"
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </Col>

                    <Col xs={24} md={4}>
                        <Button
                            type="primary"
                            size="large"
                            onClick={handleSearch}
                        >
                            Tìm kiếm
                        </Button>
                    </Col>

                    {/* CATEGORY */}
                    <Col xs={24} md={6}>
                        <Select
                            placeholder="Chọn danh mục"
                            size="large"
                            style={{ width: "100%" }}
                            allowClear
                            onChange={(v) => setCategory(v)}
                        >
                            <Option value="phone">Điện thoại</Option>
                            <Option value="laptop">Laptop</Option>
                            <Option value="tablet">Tablet</Option>
                            <Option value="watch">Đồng hồ</Option>
                        </Select>
                    </Col>

                    {/* MIN PRICE */}
                    <Col xs={12} md={3}>
                        <Input
                            placeholder="Giá từ"
                            type="number"
                            size="large"
                            onChange={(e) => setMinPrice(e.target.value)}
                        />
                    </Col>

                    {/* MAX PRICE */}
                    <Col xs={12} md={3}>
                        <Input
                            placeholder="Giá đến"
                            type="number"
                            size="large"
                            onChange={(e) => setMaxPrice(e.target.value)}
                        />
                    </Col>

                    <Col xs={24} md={4}>
                        <Button
                            type="default"
                            size="large"
                            onClick={handleFilter}
                        >
                            Lọc
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* =================== LOADING =================== */}
            {loading && (
                <div style={{ textAlign: "center", padding: 40 }}>
                    <Spin size="large" />
                </div>
            )}

            {/* =================== PRODUCT LIST =================== */}
            {!loading && products.length === 0 ? (
                <Empty description="Không tìm thấy sản phẩm" />
            ) : (
                <>
                    <List
                        grid={{ gutter: 16, column: 3 }}
                        dataSource={products}
                        renderItem={item => (
                            <List.Item>
                                <Card
                                    hoverable
                                    title={item.name}
                                    cover={
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            style={{
                                                height: 220,
                                                width: "100%",
                                                objectFit: "cover"
                                            }}
                                        />
                                    }
                                >
                                    <p><strong>Giá:</strong> {item.price}</p>
                                    <p><strong>Danh mục:</strong> {item.category}</p>
                                    <p><strong>Tồn kho:</strong> {item.stock}</p>
                                    <p>{item.description}</p>
                                </Card>
                            </List.Item>
                        )}
                    />

                    {/* =================== PAGINATION =================== */}
                    {!searchFilters.keyword &&
                        !searchFilters.category &&
                        !searchFilters.minPrice &&
                        !searchFilters.maxPrice && (
                            <Pagination
                                current={page}
                                pageSize={pageSize}
                                total={total}
                                showSizeChanger
                                onChange={onPageChange}
                                style={{ marginTop: 20, textAlign: "center" }}
                            />
                        )}
                </>
            )}
        </div>
    );
};

export default ProductsPage;
