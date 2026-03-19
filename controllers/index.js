const ProductsModel = require('../models/index');
const { uploadFile, deleteOldImage } = require('../utils/aws-helper');
const validate = require('../utils/validate');

const Controller = {};

Controller.getAll = async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        let items;
        if (keyword) {
            items = await ProductsModel.searchByName(keyword);
        } else {
            items = await ProductsModel.getAll();
        }
        res.render('index', { items: items || [], keyword });
    } catch (error) {
        req.flash('error_msg', 'Lỗi lấy danh sách sản phẩm');
        res.redirect('/');
    }
};

Controller.getOne = async (req, res) => {
    try {
        const item = await ProductsModel.getOne(req.params.id);
        if(!item) {
            req.flash('error_msg', 'Không tìm thấy sản phẩm');
            return res.redirect('/');
        }
        res.render('detail', { item });
    } catch (error) {
        req.flash('error_msg', 'Lỗi hiển thị chi tiết');
        res.redirect('/');
    }
};

Controller.addForm = (req, res) => { 
    res.render('add', { bodyData: {} }); 
};

Controller.post = async (req, res) => {
    const bodyData = req.body;
    try {
        const errors = validate.validateProduct(bodyData);
        if (errors) {
            req.flash('error_msg', errors.join(' | '));
            return res.render('add', { bodyData });
        }

        const imageUrl = await uploadFile(req.file);
        
        await ProductsModel.create({ ...bodyData, url_image: imageUrl });
        req.flash('success_msg', 'Đã thêm sản phẩm thành công');
        res.redirect('/');
    } catch (error) {
        req.flash('error_msg', 'Lỗi khi thêm sản phẩm');
        res.render('add', { bodyData });
    }
};

Controller.getEditForm = async (req, res) => {
    try {
        const id = req.params.id;
        const item = await ProductsModel.getOne(id);
        if(!item) {
            req.flash('error_msg', 'Không tìm thấy sản phẩm');
            return res.redirect('/');
        }
        res.render('edit', { item: item });
    } catch (error) {
        req.flash('error_msg', 'Lỗi lấy dữ liệu sản phẩm');
        res.redirect('/');
    }
};

Controller.put = async (req, res) => {
    const bodyData = req.body;
    try {
        const id = req.params.id;
        const errors = validate.validateProduct(bodyData);
        if (errors) {
            req.flash('error_msg', errors.join(' | '));
            // Trả về view edit nhưng phải lấy lại old_image
            return res.render('edit', { item: { id, ...bodyData, url_image: bodyData.old_image } });
        }

        let imageUrl = bodyData.old_image;
        if (req.file) {
            // Upload ảnh mới
            imageUrl = await uploadFile(req.file);
            // Kích hoạt xoá ảnh cũ nếu ảnh mới được upload
            if (bodyData.old_image) {
                deleteOldImage(bodyData.old_image);
            }
        }

        const updatedData = { ...bodyData, url_image: imageUrl };
        delete updatedData.old_image;

        await ProductsModel.update(id, updatedData);
        
        req.flash('success_msg', 'Cập nhật sản phẩm thành công');
        res.redirect('/');
    } catch (error) {
        console.error("Lỗi khi sửa:", error);
        req.flash('error_msg', 'Lỗi cập nhật dữ liệu');
        res.redirect('/edit/' + req.params.id);
    }
};

Controller.delete = async (req, res) => {
    try {
        const id = req.params.id;
        const url_image = req.body.url_image;
        await ProductsModel.delete(id);
        
        // Xoá ảnh vật lý nếu tồn tại
        if(url_image) {
             deleteOldImage(url_image);
        }
        
        req.flash('success_msg', 'Xoá sản phẩm thành công');
        res.redirect('/');
    } catch (error) {
        req.flash('error_msg', 'Lỗi khi xoá sản phẩm');
        res.redirect('/');
    }
};

module.exports = Controller;
