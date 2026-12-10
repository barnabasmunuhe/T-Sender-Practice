"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { mainnet, sepolia, anvil, zksync } from "wagmi/chains";

export default getDefaultConfig({
  appName: "TSender Prac",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
  chains: [mainnet, sepolia, anvil, zksync],
  ssr: false,
});