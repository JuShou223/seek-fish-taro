const fs = require('fs');
const path = require('path');

const svgDir = path.resolve(__dirname, '../src/assets/svg');

// // 生成js文件
// readSvgs()
//   .then(data => {
//     // let svgFile = 'export default ' + JSON.stringify(Object.assign.apply(this, data));
//     // fs.writeFile(path.resolve(__dirname, './svgs.js'), svgFile, function (err) {
//     //   if (err) throw new Error(err);
//     console.log('🚀 ~ data:', data);
//     // });
//   })
//   .catch(err => {
//     throw new Error(err);
//   });

// 遍历文件夹的函数
// function readDirectory(dir) {
//   // 读取指定目录下的所有文件和文件夹
//   fs.readdir(dir, (err, files) => {
//     if (err) {
//       console.error(`无法读取目录: ${err}`);
//       return;
//     }

//     files.forEach(file => {
//       const filePath = path.join(dir, file);
//       if (filePath.endsWith('.DS_Store')) {
//         return;
//       }

//       // 获取文件信息
//       fs.stat(filePath, (_err, stats) => {
//         if (err) {
//           console.error(`无法获取文件信息: ${err}`);
//           return;
//         }
//         if (stats.isDirectory()) {
//           // 如果是文件夹，递归调用
//           readDirectory(filePath);
//         } else if (stats.isFile()) {
//           console.log('🚀 ~ fs.stat ~ filePath:', filePath);
//           if (filePath.endsWith('.svg')) {
//             // 如果是文件，读取内容
//             fs.readFile(filePath, 'utf8', (__err, data) => {
//               if (__err) {
//                 console.error(`无法读取文件 ${filePath}: ${__err}`);
//                 return;
//               }

//               const filename =
//                 'svg_' +
//                 filePath
//                   .slice(0, filePath.lastIndexOf('.'))
//                   .split('assets/svg/')[1]
//                   .replace(/\//g, '_');
//               console.log('🚀 ~ fs.readFile ~ filename:', filename);
//             });
//           }
//         }
//       });
//     });
//   });
// }

// async function readdirAsyn
const dataMap = {};

async function readDirectory(dir) {
  try {
    // 读取指定目录下的所有文件和文件夹
    const files = await fs.readdirSync(dir);

    for (const file of files) {
      const filePath = path.join(dir, file);
      if (filePath.endsWith('.DS_Store')) {
        continue; // 跳过 .DS_Store 文件
      }
      // 获取文件信息
      const stats = await fs.statSync(filePath);
      if (stats.isDirectory()) {
        // 如果是文件夹，递归调用
        await readDirectory(filePath);
      } else if (stats.isFile()) {
        if (filePath.endsWith('.svg')) {
          //       // 如果是文件，读取内容
          const data = await fs.readFileSync(filePath, 'utf8');
          const filename =
            'svg_' +
            filePath
              .slice(0, filePath.lastIndexOf('.'))
              .split('assets/svg/')[1]
              .replace(/\//g, '_');
          console.log('🚀 ~ fs.readFile ~ filename:', filename);
          dataMap[filename] = data;
        }
      }
    }
  } catch (err) {
    console.error(`错误: ${err}`);
  }
}

async function main() {
  await readDirectory(svgDir);

  console.log('🚀 ~ readDirectory ~ readDirectory: done', Object.keys(dataMap));

  let svgFile = 'export default ' + JSON.stringify(Object.assign(dataMap));
  fs.writeFile(path.resolve(__dirname, './svgs.js'), svgFile, function (err) {
    if (err) throw new Error(err);
    // console.log('🚀 ~ data:', data);
  });
}

main();
