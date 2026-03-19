require('dotenv').config();
const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path');

AWS.config.update({
    region: process.env.AWS_REGION || 'ap-southeast-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
});

const dynamodb = new AWS.DynamoDB.DocumentClient({ 
    region: process.env.AWS_REGION || 'ap-southeast-1',
    endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
});

function randomString(length) {
    return Math.random().toString(36).substring(2, length + 2);
}

const uploadFile = async (file) => {
    if (!file) return '';
    const filePath = `${randomString(4)}-${Date.now()}-${file.originalname}`;

    if (process.env.USE_LOCAL_STORAGE === 'true') {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        fs.writeFileSync(path.join(uploadDir, filePath), file.buffer);
        return `/uploads/${filePath}`;
    }
    return '';
};

// Xoá ảnh cũ (Điểm cộng)
const deleteOldImage = (imageUrl) => {
    if (imageUrl && imageUrl.startsWith('/uploads/')) {
        const filePath = path.join(__dirname, '..', imageUrl);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }
};

module.exports = { dynamodb, uploadFile, deleteOldImage };
