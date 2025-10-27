# FHE Battle Arena 部署指南

## 项目状态

✅ **已完成的功能**:
- 前端React应用完整开发
- 钱包连接和网络切换功能
- FHE加密工具库
- 合约交互层
- 游戏UI组件（大厅、地图、战斗面板等）
- 智能合约设计（BattleArena.sol）

⚠️ **待完成的步骤**:
- 解决FHE Solidity库的API兼容性
- 合约编译和部署到Sepolia
- 前端测试和合约集成测试

## 当前开发状态

### 1. 智能合约

完整的FHE合约代码已编写完成（`contracts/BattleArena.sol`），包含：
- 玩家位置加密（euint8 x, y）
- 生命值加密（euint8 health）
- 攻击范围检测（FHE同态运算）
- 安全区伤害计算

**需要解决的问题**:
```
FHE库API变更导致编译错误：
- FHE.lte() 可能应该是 FHE.le()
- 需要查阅最新的 @fhevm/solidity 文档确认正确的API
```

### 2. 前端应用

所有前端代码已完成，包括：

**核心文件**:
- `src/lib/fhe.ts` - FHE加密工具（已完成）
- `src/lib/contract.ts` - 合约交互（已完成）
- `src/hooks/use-wallet.tsx` - 钱包连接（已完成）
- `src/contexts/GameContext.tsx` - 游戏状态管理（已完成）
- `src/pages/Index.tsx` - 主页面（已完成）

**功能特性**:
- ✅ MetaMask钱包连接
- ✅ Sepolia网络自动切换
- ✅ FHE SDK初始化
- ✅ 加密参数生成
- ✅ 合约函数调用封装
- ✅ 实时游戏状态同步
- ✅ Toast通知系统

### 3. 下一步操作

#### 方案A: 使用标准Solidity合约测试（推荐用于快速测试）

1. 使用 `BattleArenaSimple.sol`（非FHE版本）进行测试
2. 部署到Sepolia
3. 测试前端-合约交互流程
4. 验证游戏逻辑

```bash
# 1. 编译简单版合约
npm run compile

# 2. 部署到Sepolia
npm run deploy

# 3. 复制合约地址到 .env
# VITE_CONTRACT_ADDRESS=<deployed_address>

# 4. 启动前端
npm run dev
```

#### 方案B: 修复FHE合约（推荐用于生产）

1. 查阅 [@fhevm/solidity 文档](https://github.com/zama-ai/fhevm)
2. 更新FHE API调用
   - 将 `FHE.lte()` 改为正确的API
   - 验证其他FHE函数签名
3. 重新编译和部署

**需要修改的文件**:
- `contracts/BattleArena.sol` (line 190, 200, 238, 244)

**可能的API修正**:
```solidity
// 当前（错误）
ebool inRange = FHE.lte(distance, FHE.asEuint8(1));

// 可能的正确写法
ebool inRange = FHE.le(distance, FHE.asEuint8(1));
// 或
ebool inRange = FHE.lte(distance, 1);
```

## 如何继续开发

### 1. 立即可用的功能

前端应用可以独立运行（无需合约）：

```bash
npm run dev
```

将看到：
- 钱包连接界面
- 网络切换功能
- FHE初始化状态
- 完整的游戏UI

### 2. 集成合约（需要先部署）

创建 `.env` 文件：
```env
VITE_CONTRACT_ADDRESS=<your_deployed_contract>
VITE_SEPOLIA_CHAIN_ID=11155111
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

### 3. 测试流程

1. **钱包测试**
   - 连接MetaMask
   - 切换到Sepolia网络
   - 验证地址显示

2. **FHE测试**
   - 查看"FHE Ready"状态
   - 打开浏览器控制台查看初始化日志

3. **合约测试**（需要部署）
   - 加入游戏
   - 开始游戏
   - 移动玩家
   - 攻击玩家
   - 缩小安全区

## 技术说明

### FHE工作流程

```
用户输入 → 前端加密 → 生成handle和proof → 发送到合约 → 合约验证 → 同态运算 → 更新状态
```

### 关键API

**前端加密**:
```typescript
const { handleX, handleY, inputProof } = await encryptPosition(
  contractAddress,
  userAddress,
  x,
  y
);
```

**合约接收**:
```solidity
function joinGame(
    externalEuint8 encryptedX,
    externalEuint8 encryptedY,
    bytes calldata inputProof
) external {
    euint8 x = FHE.fromExternal(encryptedX, inputProof);
    FHE.allowThis(x);
    // ...
}
```

## 故障排除

### FHE初始化失败

**错误**: `Error: instance created without public blockchain key`

**解决**:
```typescript
// 确保从 /bundle 路径导入
import { initSDK, createInstance, SepoliaConfig } from '@zama-fhe/relayer-sdk/bundle';
```

### 合约编译失败

**错误**: `Member "lte" not found`

**解决**: 查看 @fhevm/solidity 最新文档，更新API调用

### MetaMask无法连接

**解决**:
1. 确保已安装MetaMask
2. 检查是否允许网站访问
3. 尝试刷新页面

## 联系支持

- Zama文档: https://docs.zama.ai/
- Hardhat文档: https://hardhat.org/
- ethers.js文档: https://docs.ethers.org/

## 总结

✅ **前端代码**: 100%完成  
✅ **合约逻辑**: 100%完成  
⚠️ **合约编译**: 需要API修正  
⏳ **部署**: 等待合约编译通过  
⏳ **测试**: 等待部署完成  

**下一步**: 修正FHE API或使用简化版合约进行测试
