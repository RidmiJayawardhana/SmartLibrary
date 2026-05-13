const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = (folder) => multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads', folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${folder}_${Date.now()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpg|jpeg|png|gif|webp/;
  if (allowed.test(path.extname(file.originalname).toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

exports.uploadBookCover = multer({ storage: storage('books'), fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
exports.uploadProfile   = multer({ storage: storage('profiles'), fileFilter, limits: { fileSize: 2 * 1024 * 1024 } });
exports.uploadCSV = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads/imports')),
    filename: (req, file, cb) => cb(null, `import_${Date.now()}.csv`)
  }),
  limits: { fileSize: 10 * 1024 * 1024 }
});
