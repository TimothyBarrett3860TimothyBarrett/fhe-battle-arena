# FHE Battle Arena - 基于全同态加密的链上大逃杀游戏

一个使用Zama FHE技术实现完全隐私保护的区块链战斗游戏。玩家位置和生命值完全加密存储在链上，确保公平竞争。

## 技术栈

### 前端
- **React 18.3** - UI框架
- **TypeScript** - 类型安全
- **Vite 5.4** - 构建工具
- **Tailwind CSS** - 样式
- **shadcn-ui** - UI组件库
- **ethers.js 6.13** - Web3交互
- **@zama-fhe/relayer-sdk 0.2.0** - FHE加密SDK

### 智能合约
- **Solidity 0.8.24** - 合约语言
- **Hardhat** - 开发框架
- **@fhevm/solidity 0.8.0** - FHE Solidity库
- **Sepolia Testnet** - 测试网络

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件填写配置
```

### 3. 编译合约
```bash
npm run compile
```

### 4. 部署合约
```bash
npm run deploy
```

### 5. 启动前端
```bash
npm run dev
```

访问 `http://localhost:8080`

## 项目结构

```
fhe-battle-arena/
├── contracts/              # 智能合约
│   └── BattleArena.sol    # 核心游戏合约
├── scripts/               # 部署脚本
├── src/
│   ├── components/        # React组件
│   ├── contexts/          # React Context
│   ├── hooks/             # 自定义Hooks
│   ├── lib/               # 工具库
│   │   ├── fhe.ts         # FHE加密工具
│   │   └── contract.ts    # 合约交互
│   └── pages/             # 页面
├── hardhat.config.ts      # Hardhat配置
└── vite.config.ts         # Vite配置
```

## FHE技术详解

### 参数传递流程

1. **前端加密**
```typescript
const input = fhe.createEncryptedInput(contractAddr, userAddr);
input.add8(x).add8(y);
const { handles, inputProof } = await input.encrypt();
```

2. **合约接收**
```solidity
function joinGame(externalEuint8 encryptedX, externalEuint8 encryptedY, bytes calldata inputProof)
```

3. **合约验证并导入**
```solidity
euint8 x = FHE.fromExternal(encryptedX, inputProof);
FHE.allowThis(x);
```

4. **同态运算**
```solidity
euint8 distance = FHE.sub(FHE.max(x1, x2), FHE.min(x1, x2));
ebool inRange = FHE.lte(distance, FHE.asEuint8(1));
```

## 参考资源

- [Zama FHE文档](https://docs.zama.ai/)
- [fhEVM Solidity库](https://github.com/zama-ai/fhevm)

## 许可证

MIT License
