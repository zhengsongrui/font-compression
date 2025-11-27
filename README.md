# 字体压缩工具说明文档(参考：https://blog.imsyy.top/posts/2023/0712)

## 1. 安装 Python 环境

- 首先，确保你的系统中安装了 Python。可以在 [Python官网](https://www.python.org/downloads/) 下载安装程序。

- Windows​
    1. 下载适用于 Windows 的 Python 安装程序。
    2. 运行安装程序，并确保在安装过程中勾选 Add Python to PATH 选项。
    3. 完成安装。

- macOS/Linux​
    1. 通常，macOS 和 Linux 系统已预装 Python。你可以通过在终端运行 python --version 来检查是否已安装 Python。

## 2. 安装 fontTools 库

- fontTools 是一个开源库，包含 pyftsubset 工具。可以使用 pip 命令安装：

    ``` bash
    pip install fonttools
    ```

- 如果你想要支持 WOFF2 格式，你还需要安装 Brotli 压缩库：

    ``` bash
    pip install brotli
    ```

## 进行字体子集化（命令方式）

- 准备工作完成后，就可以使用 pyftsubset 来进行字体子集化了，你应该指定原始字体文件、你希望包含在子集中的字符、以及任何其他相关选项。以下是一个基本示例：

    ``` bash
    pyftsubset MyFont.ttf --text="Hello, World!" --output-file="MyFont-Subset.ttf"
    ```

## 进行字体子集化（web端方式）

- 使用npm安装前后端项目运行环境
  
  ``` bash
   npm i
  ```

- 安装完成后，在项目根目录下，使用命令运行项目
  
  ``` bash
   node server.js
  ```

## 常见问题

- pyftsubset 配置参数请自行查询文档
- 如果字在web端显示有锯齿，请先前往[CloudConvert](https://cloudconvert.com/)转换格式优化锯齿后，再使用本工具进行压缩。