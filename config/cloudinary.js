const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function upload(filePath, folder = 'products') {
  if (!filePath) throw new Error('Missing file path for upload');
  return cloudinary.uploader.upload(filePath, { folder });
}

async function destroy(publicId) {
  if (!publicId) throw new Error('Missing public_id for destroy');
  return cloudinary.uploader.destroy(publicId);
}

module.exports = { cloudinary, upload, destroy };


