const { dynamodb } = require('../utils/aws-helper');
const { v4: uuidv4 } = require('uuid');
const tableName = process.env.TABLE_NAME || 'Products';

// Hàm helper để tạo bảng nếu chưa có (chỉ dùng cho local test)
const createTableIfNotExists = async () => {
    const AWS = require('aws-sdk');
    const rawDynamo = new AWS.DynamoDB({
        endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
        region: process.env.AWS_REGION || 'ap-southeast-1'
    });
    try {
        await rawDynamo.describeTable({ TableName: tableName }).promise();
    } catch (error) {
        if (error.code === 'ResourceNotFoundException') {
            await rawDynamo.createTable({
                TableName: tableName,
                KeySchema: [
                    { AttributeName: 'id', KeyType: 'HASH' }
                ],
                AttributeDefinitions: [
                    { AttributeName: 'id', AttributeType: 'S' }
                ],
                ProvisionedThroughput: {
                    ReadCapacityUnits: 5,
                    WriteCapacityUnits: 5
                }
            }).promise();
            console.log("Created table", tableName);
        }
    }
};
createTableIfNotExists();

const ProductsModel = {
    create: async (data) => {
        let id = data.id;
        if (!id) {
            const list = await dynamodb.scan({ TableName: tableName }).promise();
            id = String(list.Items.length + 1);
        }
        const params = {
            TableName: tableName,
            Item: { 
                id, 
                name: data.name,
                price: Number(data.price),
                unit_in_stock: Number(data.unit_in_stock),
                url_image: data.url_image
            },
        };
        await dynamodb.put(params).promise();
        return params.Item;
    },
    getAll: async () => {
        const params = { TableName: tableName };
        const data = await dynamodb.scan(params).promise();
        return data.Items;
    },
    searchByName: async (keyword) => {
        const params = { TableName: tableName };
        const data = await dynamodb.scan(params).promise();
        if (!keyword) return data.Items;
        return data.Items.filter(item => item.name.toLowerCase().includes(keyword.toLowerCase()));
    },
    getOne: async (id) => {
        const params = {
            TableName: tableName,
            KeyConditionExpression: 'id = :id',
            ExpressionAttributeValues: { ':id': id },
        };
        const data = await dynamodb.query(params).promise();
        return data.Items[0];
    },
    update: async (id, data) => {
        const params = {
            TableName: tableName,
            Key: { id },
            UpdateExpression: 'set #n = :name, #p = :price, #u = :unit, #i = :img',
            ExpressionAttributeNames: {
                '#n': 'name',
                '#p': 'price',
                '#u': 'unit_in_stock',
                '#i': 'url_image'
            },
            ExpressionAttributeValues: {
                ":name": data.name,
                ":price": Number(data.price),
                ":unit": Number(data.unit_in_stock),
                ":img": data.url_image
            },
            ReturnValues: 'ALL_NEW'
        };
        const result = await dynamodb.update(params).promise();
        return result.Attributes;
    },
    delete: async (id) => {
        const params = {
            TableName: tableName,
            Key: { id },
        };
        await dynamodb.delete(params).promise();
        return { id };
    }
};
module.exports = ProductsModel;
