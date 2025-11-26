const esClient = require("./esClient");

module.exports = function productESPlugin(schema) {
    const index = "products";

    // Khi tạo mới (save)
    schema.post("save", async function (doc) {
        await esClient.index({
            index,
            id: doc._id.toString(),
            document: doc.toObject(),
        });
    });

    // Khi cập nhật (findByIdAndUpdate => findOneAndUpdate)
    schema.post("findOneAndUpdate", async function () {
        const doc = await this.model.findOne(this.getQuery());
        if (!doc) return;

        await esClient.index({
            index,
            id: doc._id.toString(),
            document: doc.toObject(),
        });
    });

    // Khi xóa (findByIdAndDelete => findOneAndDelete)
    schema.post("findOneAndDelete", async function (doc) {
        if (!doc) return;

        await esClient.delete({
            index,
            id: doc._id.toString(),
        });
    });
};
