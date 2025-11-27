//  引入依赖
const path = require("path");
const express = require("express");
const { exec } = require("child_process"); // 异步执行命令（推荐，不阻塞服务）
const {
  readFolderFiles,
  upload,
  UPLOAD_DIR,
  clearFolder,
} = require("./utils.js");

//  创建 Express 应用实例
const app = express();

// 配置端口（优先从环境变量获取，默认 8088）
const PORT = 8088;

//  基础中间件配置（必备）
// 解析 JSON 格式请求体（如 POST 请求的 JSON 数据）
app.use(express.json());
// 解析表单格式请求体（如 application/x-www-form-urlencoded）
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.resolve(__dirname, "public")));

// 项目启动时清空上传文件夹和输出文件夹
clearFolder("./uploads")
  .then((result) => console.log(result.message))
  .catch((err) => console.error(err));
clearFolder("./public/output")
  .then((result) => console.log(result.message))
  .catch((err) => console.error(err));

// GET 请求 - 根路径（测试服务是否正常）
app.get("/", (req, res) => {
  res.send({
    success: true,
    message: "Express 后端服务启动成功！",
    timestamp: new Date().toISOString(),
  });
});

// 读取charset文件夹文件
app.get("/api/readCharset", async (req, res) => {
  try {
    const charsetPath = path.resolve(__dirname, "charset");
    console.log(charsetPath);
    const fileList = await readFolderFiles(charsetPath);
    // 返回 JSON 格式数据
    res.status(200).json({
      success: true,
      // message: `成功读取文件夹：${charsetPath}`,
      total: fileList.length, // 文件/目录总数
      data: fileList, // 核心文件信息数组
    });
  } catch (err) {
    // 错误处理：返回友好的 JSON 错误信息
    res.status(500).json({
      success: false,
      message: err.message,
      error: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }
});

// ========================== 上传接口 ==========================
app.post("/api/uploadAndCompress", upload.single("file"), (req, res) => {
  try {
    // req.file 是上传的文件信息
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "请选择要上传的文件",
      });
    }
    let filename = req.file.filename;
    let { fontType, charset } = req.body;
    // 构造返回的文件信息
    // const fileInfo = {
    //   originalName: req.file.originalname, // 原始文件名
    //   fileName: req.file.filename, // 存储后的文件名
    //   filePath: req.file.path, // 本地存储路径
    //   fileSize: req.file.size, // 文件大小（字节）
    //   fileType: req.file.mimetype, // 文件类型
    //   url: `http://localhost:${PORT}/uploads/${req.file.filename}`, // 可访问的文件 URL（静态托管后）
    // };
    let outputFileName = `subset-${filename.split(".")[0]}.${fontType}`;
    let outputPath = `public/output`;
    let actualCmd = `pyftsubset  "./uploads/${filename}"   --output-file="./${outputPath}/${outputFileName}"   --flavor=${fontType}    --text-file=./charset/${charset}   --layout-features='*'    --symbol-cmap    --ignore-missing-unicodes    --glyph-names  --retain-gids  --name-IDs='*'   --legacy-cmap  --no-prune-unicode-ranges   --desubroutinize     --hinting`;
    exec(actualCmd, { encoding: "gbk" }, (error, stdout, stderr) => {
      console.log("命令输出：", actualCmd);
      // Windows 输出编码用 gbk 避免乱码
      if (error) {
        console.error("命令执行失败：", error);
        return res.status(500).json({
          success: false,
          message: "命令执行失败",
          error: error.message,
        });
      }

      res.json({
        success: true,
        filePath: `/output/${outputFileName}`,
        // cmd: actualCmd,
        result: stdout,
        warnings: stderr ? stderr : null, // 可以将 stderr 作为警告信息返回
      });
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "文件上传失败",
      error: err.message,
    });
  }
});

// 错误处理中间件（统一捕获请求错误）
app.use((err, req, res, next) => {
  console.error("请求错误：", err.stack);
  res.status(500).send({
    success: false,
    message: "服务器内部错误",
    error: err.message,
  });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`服务已启动，监听端口：${PORT}`);
  console.log(`访问地址：http://localhost:${PORT}`);
});
