const fs = require('fs/promises'); 
const path = require('path');
const multer = require('multer');

// ========================== 读取文件夹的核心函数 ==========================
/**
 * 读取指定文件夹的一级文件/目录
 * @param {string} folderPath - 文件夹绝对路径
 * @returns {Promise<Array>} 文件信息数组
 */
const readFolderFiles = async (folderPath) => {
  try {
    // 1. 检查文件夹是否存在（避免读取不存在的路径）
    await fs.access(folderPath);
    // 2. 读取文件夹下所有内容（文件/子文件夹）
    const files = await fs.readdir(folderPath);
    // 3. 遍历获取每个文件的详细信息
    const fileList = await Promise.all(
      files.map(async (fileName) => {
        // 拼接文件绝对路径
        const filePath = path.join(folderPath, fileName);
        // 获取文件状态（大小、修改时间、类型等）
        const stats = await fs.stat(filePath);
        // 构造标准化的文件信息
        return {
          fileName: fileName, // 文件名（含扩展名）
          // fileExt: path.extname(fileName), // 文件扩展名（如 .js、.txt）
          // filePath: filePath, // 绝对路径
          // relativePath: path.relative(__dirname, filePath), // 相对项目根目录的路径
          fileSize: stats.size, // 原始大小（字节）
          // fileSizeFormatted: formatFileSize(stats.size), // 格式化后的大小
          // isDirectory: stats.isDirectory(), // 是否为文件夹
          // isFile: stats.isFile(), // 是否为文件
          createTime: stats.birthtime.toISOString(), // 创建时间（ISO格式）
          modifyTime: stats.mtime.toISOString() // 修改时间（ISO格式）
        };
      })
    );
    return fileList;
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`文件夹不存在：${folderPath}`);
    } else if (err.code === 'EACCES') {
      throw new Error(`无权限访问文件夹：${folderPath}`);
    } else {
      throw new Error(`读取文件夹失败：${err.message}`);
    }
  }
};


/**
 * 清空指定文件夹下的所有内容（保留文件夹本身）
 * @param {string} folderPath - 文件夹路径（相对/绝对均可，建议传绝对路径）
 * @returns {Promise<{success: boolean, message: string}>} 执行结果
 */
async function clearFolder(folderPath) {
  try {
    // 解析为绝对路径（避免相对路径歧义）
    const absolutePath = path.resolve(folderPath);

    // 检查文件夹是否存在，不存在则创建
    try {
      await fs.access(absolutePath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        await fs.mkdir(absolutePath, { recursive: true });
        return { success: true, message: `文件夹不存在，已创建：${absolutePath}` };
      }
      throw err;
    }

    // 读取文件夹内所有文件/子文件夹
    const files = await fs.readdir(absolutePath);

    // 遍历删除所有内容
    for (const file of files) {
      const filePath = path.join(absolutePath, file);
      const stats = await fs.stat(filePath);

      if (stats.isFile()) {
        // 删除文件
        await fs.unlink(filePath);
      } else if (stats.isDirectory()) {
        // 递归清空子文件夹，再删除空文件夹
        await clearFolder(filePath);
        await fs.rmdir(filePath);
      }
    }

    return {
      success: true,
      message: `成功清空文件夹：${absolutePath}`
    };
  } catch (err) {
    return {
      success: false,
      message: `清空失败：${err.message}`
    };
  }
}


const UPLOAD_DIR = path.resolve(__dirname, 'uploads');
const storage = multer.diskStorage({
  // 存储目录
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR); // 上传的文件存到 uploads 目录
  },
  // 自定义文件名（避免重名）：原文件名 + 时间戳
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); // 获取文件扩展名（如 .jpg）
    const baseName = path.basename(file.originalname, ext); // 原文件名（不含扩展名）
    const newFileName = `${baseName}_${Date.now()}${ext}`; // 新文件名：名称_时间戳.扩展名
    cb(null, newFileName);
  }
});

const fileFilter = (req, file, cb) => {
  // 允许的文件类型
  const allowedTypes = ['woff2', 'woff', 'ttf', 'eot', 'svg','otf','application/octet-stream'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // 允许上传
  } else {
    cb(new Error(`不允许上传该类型文件！仅支持：${allowedTypes.join(', ')}`), false); // 拒绝上传
  }
};

// 3. 创建 multer 实例（限制文件大小：100MB）
const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: fileFilter
});

module.exports = {
readFolderFiles,
clearFolder,
upload,
UPLOAD_DIR,
} 