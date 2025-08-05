# SeekFishTaro

# 物鱼App Taro

项目为物鱼App跨端主要逻辑项目, 支持构建为RN / 小程序

支撑IOS / Android / 微信小程序

# 版本管理

## RN版本管理
RN 版本号可以在 我的 -> (左上角设置icon) -> 关于物鱼 中查看

修改package.json中的version值可以更新版本号

如当前版本号为 1.4.0

第一位(1)除非大版本重构否则不动

第二位(4)只有当发布新版本App提交应用市场审核时将其增加1, 并保持和App壳子(seek-fish-app项目)版本号一致, 如下个提审版本号为 1.5.0

第三位(0)为发布热更新包时增加1, 如 下个热更新包版本号为 1.4.1

## 原生版本管理

版本号遵循上述规则, 保持同RN一致, 原则上末尾版本号为0, 只有当 IOS/Android 某一个过审了另一个未过审, 需要修改时, 末尾版本号才可以增加后重新提审

正式包打完之后, 需要在版本号前增加100再打一个包上传蒲公英和pushy作为预发布包, 用于测试线上环境热修包

如 1.4.0 对应的 预发布包版本号为 100.1.4.0

在每次对线上包推送热修包之前, 需要先对预发包进行推送, 验证没问题后覆盖线上包

### IOS
IOS app版本号为修改 seek-fish-app 项目 Config.xcconfig 文件

### Android
Android app版本号为修改 app/build.gradle 文件



# 开发方式
使用最新版本yarn作为包管理工具 pnpm会报错!!!!!

```
corepack enable

yarn set version stable

yarn install
```

## tailwindcss构建
npm run css-build

执行后代码中可以使用tailwindcss来写class

## 开发RN
npm run dev:rn

之后通过模拟器或者实机启动App 刷新即可(command+r 或者 ctrl+command+z 选 Reload)

## 开发小程序
npm run dev:weapp

小程序开发者工具打开 dist 文件夹即可

开发时需要观察小程序与RN 表现不一致的地方要进行处理


# 如何Debug RN
## 检查界面元素
npx react-devtools

## Reactotron
Reactotron 是一款功能强大的 React 和 React Native 应用程序调试器。它为开发人员提供了一个易于使用的界面来监控其应用程序的状态、网络请求和性能指标
下载链接: https://github.com/infinitered/reactotron/releases

## Debug JS
在Chrome中输入 chrome://inspect, 点击Configure... 输入 localhost:8081 添加


