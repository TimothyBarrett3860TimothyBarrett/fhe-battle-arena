/**
 * FHE工具函数 - 修复版本
 * 基于Zama FHE SDK实现加密功能
 */

import { getAddress } from 'ethers';

// 从web路径导入FHE SDK（浏览器环境）
let SDK: any = null;

async function loadSDK() {
  if (SDK) return SDK;
  
  // 在浏览器环境使用 /web 路径
  SDK = await import('@zama-fhe/relayer-sdk/web');
  return SDK;
}

// FHE实例缓存
let fheInstance: any = null;
let isInitialized = false;

// Sepolia配置
const SepoliaConfig = {
  chainId: 11155111,
  publicKeyId: '0x8d8fE8a2Ca5f6c3Cf88C2CC77b0D8eA6ec1cC0E2'
};

/**
 * 初始化FHE SDK
 */
export async function initializeFHE(): Promise<any> {
  if (fheInstance && isInitialized) {
    return fheInstance;
  }

  try {
    console.log('Loading FHE SDK...');
    const sdk = await loadSDK();

    console.log('Initializing FHE SDK...');

    if (sdk.initSDK) {
      await sdk.initSDK();
      console.log('WASM initialized');
    }

    if (sdk.createInstance) {
      fheInstance = await sdk.createInstance(SepoliaConfig);
      console.log('FHE instance created');
    }

    isInitialized = true;
    return fheInstance;
  } catch (error) {
    console.error('Failed to initialize FHE:', error);
    throw new Error(`FHE initialization failed: ${error}`);
  }
}

export function getFHEInstance(): any {
  if (!fheInstance || !isInitialized) {
    throw new Error('FHE not initialized. Call initializeFHE() first.');
  }
  return fheInstance;
}

export async function encryptPosition(
  contractAddress: string,
  userAddress: string,
  x: number,
  y: number
): Promise<{ handleX: string; handleY: string; inputProof: string }> {
  const fhe = getFHEInstance();
  const contractAddr = getAddress(contractAddress) as `0x${string}`;
  const userAddr = userAddress as `0x${string}`;

  const input = fhe.createEncryptedInput(contractAddr, userAddr);
  input.add8(x).add8(y);
  const { handles, inputProof } = await input.encrypt();

  return {
    handleX: handles[0],
    handleY: handles[1],
    inputProof: inputProof,
  };
}

export function isFHEReady(): boolean {
  return isInitialized && fheInstance !== null;
}

export function resetFHE(): void {
  fheInstance = null;
  isInitialized = false;
}
