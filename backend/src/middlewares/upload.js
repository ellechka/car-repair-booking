import multer from 'multer';

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // max size is 10 MB
  },
  fileFilter: (req, file, cb) => {
    // only allows images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const error = new Error('Only images are allowed!');
      error.status = 400;
      cb(error, false);
    }
  },
});

export {upload};