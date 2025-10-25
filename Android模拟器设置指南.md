# Android模拟器设置指南

## 问题分析
您遇到的错误是因为没有Android模拟器运行，或者没有连接Android设备。

## 解决方案

### 方案1：使用Android Studio创建模拟器（推荐）

1. **打开Android Studio**
2. **打开AVD Manager**：
   - 点击工具栏的 "AVD Manager" 图标
   - 或者 Tools → AVD Manager

3. **创建新的虚拟设备**：
   - 点击 "Create Virtual Device"
   - 选择设备类型（推荐：Pixel 4 或 Pixel 5）
   - 选择系统镜像（推荐：API 30 或更高版本）
   - 点击 "Next" → "Finish"

4. **启动模拟器**：
   - 在AVD Manager中点击 "Play" 按钮启动模拟器
   - 等待模拟器完全启动

5. **运行React Native应用**：
```bash
cd Settled/client
npx react-native run-android
```

### 方案2：使用真机设备

1. **启用开发者选项**：
   - 设置 → 关于手机 → 连续点击"版本号"7次
   - 返回设置 → 开发者选项 → 启用"USB调试"

2. **连接设备**：
   - 用USB线连接手机到电脑
   - 在手机上允许USB调试

3. **验证设备连接**：
```bash
adb devices
```
应该看到您的设备列表

4. **运行应用**：
```bash
cd Settled/client
npx react-native run-android
```

### 方案3：使用命令行创建模拟器

1. **列出可用的系统镜像**：
```bash
sdkmanager --list | grep "system-images"
```

2. **安装系统镜像**：
```bash
sdkmanager "system-images;android-30;google_apis;x86_64"
```

3. **创建AVD**：
```bash
avdmanager create avd -n "Pixel_4_API_30" -k "system-images;android-30;google_apis;x86_64"
```

4. **启动模拟器**：
```bash
emulator -avd Pixel_4_API_30
```

## 环境检查

运行以下命令检查环境：
```bash
npx react-native doctor
```

如果发现问题，按照提示解决。

## 常见问题解决

### 1. 模拟器启动慢
- 确保启用了硬件加速（HAXM或Hyper-V）
- 增加模拟器的RAM分配

### 2. 设备连接问题
- 确保USB驱动已安装
- 尝试不同的USB端口
- 重启ADB服务：`adb kill-server && adb start-server`

### 3. Gradle构建失败
- 清理项目：`cd android && ./gradlew clean`
- 重新构建：`npx react-native run-android`

## 快速测试

如果模拟器或设备已准备好，直接运行：
```bash
cd Settled/client
npx react-native run-android
```

应用应该会自动安装并启动。
