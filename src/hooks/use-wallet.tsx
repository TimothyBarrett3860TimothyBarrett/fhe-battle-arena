/**
 * 钱包连接Hook
 * 处理MetaMask连接和网络切换
 */

import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { toast } from 'sonner';

const SEPOLIA_CHAIN_ID = '0xaa36a7'; // 11155111 in hex
const SEPOLIA_RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com';

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  chainId: number | null;
  isCorrectNetwork: boolean;
}

export function useWallet() {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    address: null,
    provider: null,
    signer: null,
    chainId: null,
    isCorrectNetwork: false,
  });

  const [isConnecting, setIsConnecting] = useState(false);

  // 检查是否安装了MetaMask
  const hasMetaMask = () => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  };

  // 检查是否是Sepolia网络
  const isSepoliaNetwork = (chainId: number) => {
    return chainId === 11155111;
  };

  // 连接钱包
  const connect = useCallback(async () => {
    if (!hasMetaMask()) {
      toast.error('Please install MetaMask');
      return;
    }

    setIsConnecting(true);

    try {
      const provider = new BrowserProvider(window.ethereum);

      // 请求账户访问
      const accounts = await provider.send('eth_requestAccounts', []);
      const address = accounts[0];

      // 获取网络信息
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      // 获取signer
      const signer = await provider.getSigner();

      setWalletState({
        isConnected: true,
        address,
        provider,
        signer,
        chainId,
        isCorrectNetwork: isSepoliaNetwork(chainId),
      });

      toast.success('Wallet connected');

      // 如果不是Sepolia网络，提示切换
      if (!isSepoliaNetwork(chainId)) {
        toast.warning('Please switch to Sepolia network');
      }
    } catch (error: any) {
      console.error('Failed to connect wallet:', error);
      toast.error(error.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // 断开连接
  const disconnect = useCallback(() => {
    setWalletState({
      isConnected: false,
      address: null,
      provider: null,
      signer: null,
      chainId: null,
      isCorrectNetwork: false,
    });
    toast.info('Wallet disconnected');
  }, []);

  // 切换到Sepolia网络
  const switchToSepolia = useCallback(async () => {
    if (!hasMetaMask()) {
      toast.error('MetaMask not installed');
      return;
    }

    try {
      // 尝试切换到Sepolia
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });

      toast.success('Switched to Sepolia network');
    } catch (error: any) {
      // 如果网络不存在，添加它
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID,
                chainName: 'Sepolia Test Network',
                nativeCurrency: {
                  name: 'Sepolia ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: [SEPOLIA_RPC_URL],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });

          toast.success('Sepolia network added and switched');
        } catch (addError: any) {
          console.error('Failed to add Sepolia network:', addError);
          toast.error('Failed to add Sepolia network');
        }
      } else {
        console.error('Failed to switch network:', error);
        toast.error('Failed to switch network');
      }
    }
  }, []);

  // 监听账户变化
  useEffect(() => {
    if (!hasMetaMask()) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        // 账户变化时重新连接
        connect();
      }
    };

    const handleChainChanged = () => {
      // 网络变化时重新加载页面
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [connect, disconnect]);

  // 自动连接（如果之前连接过）
  useEffect(() => {
    const autoConnect = async () => {
      if (!hasMetaMask()) return;

      try {
        const provider = new BrowserProvider(window.ethereum);
        const accounts = await provider.send('eth_accounts', []);

        if (accounts.length > 0) {
          connect();
        }
      } catch (error) {
        console.error('Auto-connect failed:', error);
      }
    };

    autoConnect();
  }, [connect]);

  return {
    ...walletState,
    isConnecting,
    hasMetaMask: hasMetaMask(),
    connect,
    disconnect,
    switchToSepolia,
  };
}

// 声明window.ethereum类型
declare global {
  interface Window {
    ethereum: any;
  }
}
