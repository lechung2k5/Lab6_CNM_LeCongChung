module.exports = {
  validateProduct: (payload) => {
    const { name, price, unit_in_stock } = payload;
    const errors = [];
    if (!name || name.trim() === '') errors.push("Tên sản phẩm không được để trống.");
    if (!price || isNaN(price) || Number(price) <= 0) errors.push("Giá sản phẩm phải là số lớn hơn 0.");
    if (!unit_in_stock || isNaN(unit_in_stock) || Number(unit_in_stock) < 0) errors.push("Số lượng tồn kho phải là số không âm.");
    return errors.length > 0 ? errors : null;
  }
};
